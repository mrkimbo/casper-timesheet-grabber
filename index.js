/**
 * Created by kim.holland on 07/10/15.
 */

/* global require */

var utils = require('utils'),
    config = require('./config'),
    timeSheets = [];


var casper = require('casper').create({
    verbose: true,
    logLevel: 'debug',
    waitTimeout: 5000,
    viewportSize: {
        width: 1280,
        height: 1024
    }
});


// won't work due to x-domain & ssl issues
function _getTimesheets() {
    var links = document.querySelectorAll('.list a');
    return Array.prototype.map.call(links, function (el) {
        return el.getAttribute('href');
    });
}

function _sanitise(str) {
    return str.replace(/\//g, '-');
}

function login() {
    var loggedIn = this.exists('#loggedInUserHeader');
    var form = 'form#loginForm';

    if (!config.auth.user || !config.auth.pass) {
        this.die('Login credentials not configured correctly in config', 1);
    }

    if (!loggedIn) {
        if (this.exists(form)) {
            this.fill('form#loginForm', {
                'j_username': config.auth.user,
                'j_password': config.auth.pass
            }, true);
        } else {
            this.die('Not logged in and cannot find login form', 1);
        }
    }
}

function getTimesheetLinks() {
    var header = 'Submitted Timesheets';
    if (this.fetchText('h1') === header) {
        var dates = this.fetchText('.list tbody tr').match(/\d{2}\/\d{2}\/\d{4}/g);
        var links = this.getElementsAttribute('.list a', 'href');

        timeSheets = dates.filter(function (item, idx) {
            return !(idx % 4);
        }).map(function (item, idx) {
            return {
                name: item,
                link: links[idx]
            }
        });

        //utils.dump(timeSheets);
    } else {
        this.die('Failed to reach the timesheet page... Please check Auth credentials');
    }
}

function processTimesheet() {
    var item, from, to;
    if (!timeSheets.length) {
        this.log('Complete');
        return;
    }

    item = timeSheets.shift();
    //this.log('Processing: ' + item.link);
    this.open(config.siteRoot + item.link).then(function () {

        from = this.fetchText('h1 span:first-child');
        to = this.fetchText('h1 span:last-child');

        // if only looking for last month
        if(config.filter === 'month') {
            // test date here..
        }

        this.captureSelector(
            config.images.name
                .replace(/\{FROM_DATE\}/, _sanitise(from))
                .replace(/\{TO_DATE\}/, _sanitise(to)),
            '#contractor-timesheet',
            config.images.output
        );

    }.bind(this));

    this.then(processTimesheet);

}

casper.on("resource.error", function (resourceError) {
    console.log('Unable to load resource (#' + resourceError.id + 'URL:' + resourceError.url + ')');
    console.log('Error code: ' + resourceError.errorCode + '. Description: ' + resourceError.errorString);
    this.exit(1);
});


casper.start(config.siteRoot);
casper.then(login);
casper.thenOpen(config.siteRoot + 'contractorTimesheet/list');
casper.then(getTimesheetLinks);
casper.then(processTimesheet);

casper.run();

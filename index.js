/**
 * Created by kim.holland on 07/10/15.
 */

/* global require */

var utils = require('utils');

var Config = {
    siteRoot: 'https://thehub.gamesys.corp/',
    auth: {
        user: '?????',
        pass: '?????'
    },
    images: {
        store: 'screenshots/timesheet-{NAME}.jpg',
        config: {
            format: 'jpg',
            quality: 85
        }
    }
};
var timeSheets = [];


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
function js_getTimesheets() {
    var links = document.querySelectorAll('.list a');
    return Array.prototype.map.call(links, function (el) {
        return el.getAttribute('href');
    });
}


function login() {
    var loggedIn = this.exists('#loggedInUserHeader');
    var form = 'form#loginForm';

    if (!loggedIn) {
        if (this.exists(form)) {
            this.fill('form#loginForm', {
                'j_username': Config.auth.user,
                'j_password': Config.auth.pass
            }, true);
        } else {
            this.die('Not logged in and cannot find login form', 1);
        }
    }
}

function getTimesheetLinks() {
    var header = 'Submitted Timesheets';
    if (this.fetchText('h1') === header) {
        timeSheets = this.getElementsAttribute('.list a', 'href');
    } else {
        this.die('Failed to reach the timesheet page...');
    }
}

function processTimesheet() {
    var link, name;
    if(!timeSheets.length) {
        this.log('Complete');
        return;
    }

    link = timeSheets.shift();
    name = (link.match(/\/([^\/]+)$/) || []).pop();
    if(name) {
        this.log('Processing: ' + name);
        this.open(Config.siteRoot + link).then(function() {

            this.captureSelector(
                Config.images.store.replace(/\{NAME\}/,name),
                '#contractor-timesheet',
                Config.images.config
            );

        }.bind(this));
    }

    this.then(processTimesheet);

}

casper.on("resource.error", function (resourceError) {
    console.log('Unable to load resource (#' + resourceError.id + 'URL:' + resourceError.url + ')');
    console.log('Error code: ' + resourceError.errorCode + '. Description: ' + resourceError.errorString);
    this.exit(1);
});


casper.start(Config.siteRoot);
casper.then(login);
casper.thenOpen(Config.siteRoot + 'contractorTimesheet/list');
casper.then(getTimesheetLinks);
casper.then(processTimesheet);

casper.run();

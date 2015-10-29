/**
 * Created by kim.holland on 08/10/15.
 */

var config = {

    auth: {
        user: 'bob.contractor',
        pass: 'P4ssW0rd'
    },

    siteRoot: 'https://thehub.gamesys.corp/',
    images: {
        folder: 'img/',
        name: '{FROM_DATE} -> {TO_DATE}.jpg',
        output: {
            format: 'jpg',
            quality: 85
        }
    }

};

module.exports = config;

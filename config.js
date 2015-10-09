/**
 * Created by kim.holland on 08/10/15.
 */

var config = {

    auth: {
        user: 'bob.contractor',
        pass: 'P4ssW0rd'
    },

    filter: 'all', // month, all

    siteRoot: 'https://thehub.gamesys.corp/',
    images: {
        name: 'img/{FROM_DATE} -> {TO_DATE}.jpg',
        output: {
            format: 'jpg',
            quality: 85
        }
    }

};

module.exports = config;

const fetch = require('node-fetch');

// This module talks to the Notes API over HTTP.
// That is the "programmatically connect to a REST API" part of the assignment.

function getBaseUrl() {
    var host = process.env.NOTES_API_HOST || 'localhost';
    var port = process.env.NOTES_API_PORT || '3001';
    return 'http://' + host + ':' + port;
}

function listNotes() {
    console.log('Calling Notes API: GET /notes');
    return fetch(getBaseUrl() + '/notes')
        .then(res => {
            if (!res.ok) {
                throw new Error('Notes API returned ' + res.status);
            }
            return res.json();
        });
}

function getNote(id) {
    console.log('Calling Notes API: GET /notes/' + id);
    return fetch(getBaseUrl() + '/notes/' + id)
        .then(res => {
            if (!res.ok) {
                throw new Error('Notes API returned ' + res.status);
            }
            return res.json();
        });
}

function createNote(bookTitle, author, noteText) {
    console.log('Calling Notes API: POST /notes');
    return fetch(getBaseUrl() + '/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            bookTitle: bookTitle,
            author: author,
            noteText: noteText
        })
    })
        .then(res => {
            if (!res.ok) {
                throw new Error('Notes API returned ' + res.status);
            }
            return res.json();
        });
}

function deleteNote(id) {
    console.log('Calling Notes API: DELETE /notes/' + id);
    return fetch(getBaseUrl() + '/notes/' + id, {
        method: 'DELETE'
    })
        .then(res => {
            if (!res.ok) {
                throw new Error('Notes API returned ' + res.status);
            }
            return res.json();
        });
}

module.exports = {
    listNotes: listNotes,
    getNote: getNote,
    createNote: createNote,
    deleteNote: deleteNote
};

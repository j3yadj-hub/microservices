const express = require('express');
const path = require('path');
const os = require('os');
const notesClient = require('./notesClient');

const app = express();
const port = process.env.PORT || 3000;

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

// Show which pod answered the request (useful when scaling)
function hostnameInfo() {
    return { hostname: os.hostname() };
}

// Pages
// --------------------
var router = express.Router();
router.get('/', startPage);
router.get('/list', listPage);
router.get('/add', addPage);
router.post('/add', addNote);
router.post('/delete/:id', deleteNote);
app.use('/', router);

function startPage(req, res) {
    console.log('Start page requested from', req.hostname);
    return res.render('index', hostnameInfo());
}

function listPage(req, res) {
    console.log('Listing notes via Notes API...');
    return notesClient.listNotes()
        .then(notes => res.render('list', { notes: notes, ...hostnameInfo() }))
        .catch(err => {
            console.log('Could not list notes:', err.message);
            return res.render('list', {
                notes: [],
                error: 'Could not reach Notes API: ' + err.message,
                ...hostnameInfo()
            });
        });
}

function addPage(req, res) {
    return res.render('add', hostnameInfo());
}

function addNote(req, res) {
    var bookTitle = req.body.bookTitle;
    var author = req.body.author;
    var noteText = req.body.noteText;

    console.log('Adding note for book:', bookTitle);
    return notesClient.createNote(bookTitle, author, noteText)
        .then(() => res.redirect('/list'))
        .catch(err => {
            console.log('Could not add note:', err.message);
            return res.render('add', {
                error: 'Could not save note: ' + err.message,
                ...hostnameInfo()
            });
        });
}

function deleteNote(req, res) {
    console.log('Deleting note', req.params.id);
    return notesClient.deleteNote(req.params.id)
        .then(() => res.redirect('/list'))
        .catch(err => {
            console.log('Could not delete note:', err.message);
            return res.redirect('/list');
        });
}

// Small REST endpoint on the frontend as well,
// so both microservices expose a REST API.
app.get('/api/info', function (req, res) {
    res.json({
        service: 'frontend-api',
        hostname: os.hostname(),
        notesApiHost: process.env.NOTES_API_HOST || 'localhost'
    });
});

app.get('/health', function (req, res) {
    res.json({ status: 'ok', service: 'frontend-api' });
});

app.listen(port, function () {
    console.log('Frontend API listening on port', port);
});

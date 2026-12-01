const express = require('express');
const mongoose = require('mongoose');
const Note = require('./notesStore');

const app = express();
const port = process.env.PORT || 3001;

app.use(express.json());

// Where to find MongoDB. In kubernetes this comes from a ConfigMap.
const mongoHost = process.env.MONGO_HOST || 'localhost';
const mongoPort = process.env.MONGO_PORT || '27017';
const mongoDb = process.env.MONGO_DB || 'booknotes';
const mongoUrl = 'mongodb://' + mongoHost + ':' + mongoPort + '/' + mongoDb;

console.log('Connecting to MongoDB at', mongoUrl);

// MongoDB may start later than this pod, so keep retrying.
function connectWithRetry() {
    mongoose.connect(mongoUrl)
        .then(() => console.log('Connected to MongoDB'))
        .catch(err => {
            console.log('Could not connect to MongoDB:', err.message);
            console.log('Retrying in 5 seconds...');
            setTimeout(connectWithRetry, 5000);
        });
}
connectWithRetry();

// REST API
// --------------------

// List all notes
app.get('/notes', function (req, res) {
    Note.find({})
        .then(notes => res.json(notes))
        .catch(err => {
            console.log('Error listing notes', err);
            res.status(500).json({ error: 'Could not list notes' });
        });
});

// Get one note by id
app.get('/notes/:id', function (req, res) {
    Note.findById(req.params.id)
        .then(note => {
            if (!note) {
                return res.status(404).json({ error: 'Note not found' });
            }
            return res.json(note);
        })
        .catch(err => {
            console.log('Error getting note', err);
            res.status(500).json({ error: 'Could not get note' });
        });
});

// Create a new note
app.post('/notes', function (req, res) {
    var note = new Note({
        bookTitle: req.body.bookTitle || 'Untitled',
        author: req.body.author || 'Unknown',
        noteText: req.body.noteText || ''
    });

    note.save()
        .then(saved => {
            console.log('Created note for book:', saved.bookTitle);
            res.status(201).json(saved);
        })
        .catch(err => {
            console.log('Error creating note', err);
            res.status(500).json({ error: 'Could not create note' });
        });
});

// Update a note
app.put('/notes/:id', function (req, res) {
    Note.findByIdAndUpdate(
        req.params.id,
        {
            bookTitle: req.body.bookTitle,
            author: req.body.author,
            noteText: req.body.noteText
        },
        { new: true }
    )
        .then(note => {
            if (!note) {
                return res.status(404).json({ error: 'Note not found' });
            }
            console.log('Updated note', note._id);
            return res.json(note);
        })
        .catch(err => {
            console.log('Error updating note', err);
            res.status(500).json({ error: 'Could not update note' });
        });
});

// Delete a note
app.delete('/notes/:id', function (req, res) {
    Note.findByIdAndDelete(req.params.id)
        .then(note => {
            if (!note) {
                return res.status(404).json({ error: 'Note not found' });
            }
            console.log('Deleted note', note._id);
            return res.json({ message: 'Note deleted', id: note._id });
        })
        .catch(err => {
            console.log('Error deleting note', err);
            res.status(500).json({ error: 'Could not delete note' });
        });
});

// Simple health check so we can see the service is up
app.get('/health', function (req, res) {
    res.json({ status: 'ok', service: 'notes-api' });
});

app.listen(port, function () {
    console.log('Notes API listening on port', port);
});

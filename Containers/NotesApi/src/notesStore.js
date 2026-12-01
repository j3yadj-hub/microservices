var mongoose = require('mongoose');
var Schema = mongoose.Schema;

// Simple schema for a note about a book
var noteSchema = new Schema({
    bookTitle: String,
    author: String,
    noteText: String,
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Note', noteSchema);

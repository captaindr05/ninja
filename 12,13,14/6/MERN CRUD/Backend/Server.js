const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

/* Middleware */

app.use(cors());
app.use(express.json());

/* MongoDB Connection */

mongoose.connect('mongodb://127.0.0.1:27017/studentDB')

.then(() => {
  console.log('MongoDB Connected');
})

.catch((err) => {
  console.log(err);
});

/* Schema */

const UserSchema = new mongoose.Schema({

  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    trim: true
  }

});

/* Model */

const User = mongoose.model('User', UserSchema);

/* INSERT API */

app.post('/addUser', async (req, res) => {

  try {

    const user = new User(req.body);

    await user.save();

    res.status(201).send(user);

  }

  catch(err) {

    res.status(400).send(err);

  }

});

/* GET API */

app.get('/users', async (req, res) => {

  try {

    const users = await User.find();

    res.send(users);

  }

  catch(err) {

    res.status(500).send(err);

  }

});

/* GET SINGLE USER API */

app.get('/user/:id', async (req, res) => {

  try {

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).send({ message: 'User not found' });
    }

    res.send(user);

  }

  catch(err) {

    res.status(500).send(err);

  }

});

/* UPDATE API */

app.put('/updateUser/:id', async (req, res) => {

  try {

    const updatedUser = await User.findByIdAndUpdate(

      req.params.id,
      req.body,
      { new: true }

    );

    if (!updatedUser) {
      return res.status(404).send({ message: 'User not found' });
    }

    res.send(updatedUser);

  }

  catch(err) {

    res.status(400).send(err);

  }

});

/* DELETE API */

app.delete('/deleteUser/:id', async (req, res) => {

  try {

    const deletedUser = await User.findByIdAndDelete(req.params.id);

    if (!deletedUser) {
      return res.status(404).send({ message: 'User not found' });
    }

    res.send({ message: 'User deleted successfully' });

  }

  catch(err) {

    res.status(500).send(err);

  }

});

/* Server */

app.listen(5000, () => {

  console.log('Server Running on Port 5000');

});

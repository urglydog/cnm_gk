require('dotenv').config();
const express = require('express');
const app = express();
const ticketRoutes = require('./routes/ticketRouter');

app.set('view engine','ejs');
app.set('views','./views'); 

app.use(express.urlencoded({extended: true}));
app.use(express.json());

app.use(express.static('public'));

app.use('/',ticketRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, ()=>{
    console.log('Server đang chạy');
    
})
const express = require('express');
require('dotenv').config();
const app = express();
const itemRouter = require('./router/itemRouter');

app.set('view engine','ejs');
app.set('views','./views');
app.use(express.urlencoded({extended: true}));
app.use(express.json());
app.use(express.static('public'));

app.use('/',itemRouter);
const PORT = process.env.PORT || 3000;
app.listen(PORT,()=>{
    console.log('Server đang chạy');
    
})
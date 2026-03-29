// let ticket = [
//     {ticketId : '01', evenName: 'Opera', category: 'VIP', quantity: 2, price: 2000000, evenDate:'2026-03-24', img: 'https://via.placeholder.com/100'},
//     {ticketId : '02', evenName: 'Opera', category: 'VVIP', quantity: 2, price: 2000000, evenDate:'2026-03-24', img: 'https://via.placeholder.com/100'},
//     {ticketId : '03', evenName: 'Opera', category: 'VIP', quantity: 2, price: 2000000, evenDate:'2026-03-24', img: 'https://via.placeholder.com/100'},
//     {ticketId : '04', evenName: 'Opera', category: 'NORMAL', quantity: 2, price: 2000000, evenDate:'2026-03-24', img: 'https://via.placeholder.com/100'},
// ]
const {docClient,s3} = require('../config/aws-config')
const TABLE = 'ticket_gk';
const {multer} = require('multer');
const renderAddForm =(req,res)=>{
    res.render('add');
};

const renderEditForm = async(req,res)=>{
    const id = req.params.ticketId;
    const params = {
        TableName: TABLE,
        Key:{ticketId: id}
    }
    try {
        const data = await docClient.get(params).promise();
        res.render('edit',{ticket: data.Item});
    } catch (error) {
        console.error(error);
        
    }
}

const editTicket = async(req,res)=>{
    const id = req.params.ticketId;
    const {evenName, category, evenDate, quantity, price, oldimg} = req.body;
        const file = req.file;
        let imgurl = oldimg;
        try {
            if(file){
                const s3param = {
            Bucket: process.env.BUCKET,
            Key: `${Date.now()}_${file.originalname}`,
            Body: file.buffer,
            ContentType: file.mimetype,
            ACL: 'public-read'
        } 
        const s3rs = await s3.upload(s3param).promise();
    imgurl = s3rs.Location;
            }
        const dynamodbParams = {
            TableName: TABLE,
            Item:{
                ticketId: id,
                evenName: evenName,
                evenDate: evenDate,
                quantity: Number(quantity),
                price: Number(price),
                category: category,
                img: imgurl
            }
        }
        await docClient.put(dynamodbParams).promise();
        res.redirect('/');
        } catch (error) {
        }
}
const addTicket = async(req,res) => {
    try {
        const {ticketId, evenName, category, evenDate, quantity, price, img} = req.body;
        const file = req.file;
        const s3param = {
            Bucket: process.env.BUCKET,
            Key: `${Date.now()}_${file.originalname}`,
            Body: file.buffer,
            ContentType: file.mimetype,
            ACL: 'public-read'
        }
        const s3rs = await s3.upload(s3param).promise();
        const imgurl = s3rs.Location;

        const dynamodbParams = {
            TableName: TABLE,
            Item:{
                ticketId: ticketId,
                evenName: evenName,
                evenDate: evenDate,
                quantity: Number(quantity),
                price: Number(price),
                category: category,
                img: imgurl
            }
        }
        await docClient.put(dynamodbParams).promise();
        res.redirect('/');
    } catch (error) {
        console.error(error);
        
    }
}
const deleteTicket =async (req,res)=>{
    const id = req.params.ticketId;
    const params = {
        TableName: TABLE,
        Key:{
            ticketId: id
        }
    }
    try {
        await docClient.delete(params).promise();
        res.redirect('/');
    } catch (error) {
        console.error(error);
        
    }
}
const getAll = async (req,res)=>{
    const params = {
        TableName: TABLE
    }
    try {
        const data = await docClient.scan(params).promise();

        const tickets = data.Items;

        res.render('index',{tickets:  tickets})
    } catch (error) {
        
    }
}

module.exports={
    getAll, renderAddForm, addTicket, deleteTicket,renderEditForm, editTicket
}
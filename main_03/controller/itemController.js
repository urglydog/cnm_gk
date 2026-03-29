// const data = [
//     {id: 'P01', name: 'ầâf', status: 'VIP', data: '2026-03-24', quantity: 3, price: 20000, img: 'https://via.placeholder.com/100'}
// ]
const TABLE = 'item_02';
const {docClient, s3} = require('../config/aws-config')
const getall = async(req,res)=>{
    const search = (req.query.search || '').trim().toLowerCase();
    const params = {
        TableName:  TABLE
    }
    try {
        const data = await docClient.scan(params).promise();
        let items = data.Items || [];
        if(search){
            items = items.filter(item=>{
                const id = (item.id || '').toLowerCase();
                const name = (item.name || '').toLowerCase();
                const status = (item.status||'').toLowerCase();
                return id.includes(search) || name.includes(search) || status.includes(search);
            })
        }
    res.render('index',{items: items, search: search});

    } catch (error) {
        console.error(error);
        
    }
}
const renderAddForm = async(req,res)=>{
    res.render('add');
}
const addItem = async(req,res)=>{
    try {
        const {id,name,date,price,quantity,img,status} = req.body;
        const file = req.file;
        const s3pr = {
            Bucket: process.env.BUCKET,
            Key: `${Date.now()}_${file.originalname}`,
            Body: file.buffer,
            ContentType: file.mimetype,
            ACL: 'public-read'
        }
        const s3rs = await s3.upload(s3pr).promise();
        const imgurl = s3rs.Location;
        const dynapr = {
            TableName: TABLE,
            Item:{
                id: id,
                name: name,
                date: date,
                price: Number(price),
                quantity: Number(quantity),
                img: imgurl,
                status: status
            }
        }
        await docClient.put(dynapr).promise();
        res.redirect('/');
    } catch (error) {
        
    }
}
const deleteItem = async(req,res)=>{
    const id = req.params.id;
    const pr = {
        TableName: TABLE,
        Key:{
            id: id
        }
    }
    try {
        await docClient.delete(pr).promise();
        res.redirect('/');
    } catch (error) {
        
    }
}
const renderEditForm = async(req,res)=>{
    const id = req.params.id;
    const params = {
        TableName: TABLE,
        Key:{
            id:id
        }
    }
    try {
        const data = await docClient.get(params).promise();
        res.render('edit',{item: data.Item})
    } catch (error) {
        
    }
}
const editItem = async(req,res)=>{
    const id = req.params.id;
    const {name,date,price,quantity,oldimg,status} = req.body;
        const file = req.file;
        let imgurl = oldimg;
        try {
            if(file){
                const s3pr = {
                    Bucket: process.env.BUCKET,
                    Key: `${Date.now()}_${file.originalname}`,
                    Body: file.buffer,
                    ContentType: file.mimetype,
                    ACL: 'public-read'
                };
                const s3rs = await s3.upload(s3pr).promise();
                // cập nhật lại biến imgurl với link ảnh mới
                imgurl = s3rs.Location;
            }
            const dynapr = {
            TableName: TABLE,
            Item:{
                id: id,
                name: name,
                date: date,
                price: Number(price),
                quantity: Number(quantity),
                img: imgurl,
                status: status
            }
        }
        await docClient.put(dynapr).promise();
        res.redirect('/');
        } catch (error) {
            console.log(error);
            
        }

        
}
module.exports={getall, renderAddForm,addItem,deleteItem,renderEditForm,editItem}
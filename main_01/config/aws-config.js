require('dotenv').config();

const AWS = require('aws-sdk');

AWS.config.update({
    region: process.env.REGION,
    accessKeyId: process.env.KEY,
    secretAccessKey: process.env.SECRET,
})

const docClient = new AWS.DynamoDB.DocumentClient();
const s3 = new AWS.S3();

module.exports={
    docClient,
    s3
}
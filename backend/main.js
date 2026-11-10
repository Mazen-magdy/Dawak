import express from "express";
import cors from "cors"
import getUserData from "./Controllers/getUserData.js";
import net from "net"
const app = express();
const port = 3001;

const corsOptions = {
  origin: 'http://localhost:3000', // Replace with your frontend's exact URL and port
  optionsSuccessStatus: 200,
  credentials: true // Set to true if your frontend sends cookies or authorization headers
};

app.use(cors(corsOptions));

app.get('/test', (req, res) => getUserData(req, res) );
app.post('/', (req, res) => getUserData(req, res) );

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});



/*
Patient:
  signin
  signup
  change_data - changes all data
  change_password
  change_image
  optional:
    change_phone
    change_اي حاجة موجوده في الجدول

  makeRequest 
  // a socket is here 

*/ 

/*
Patient:
  signin
  signup
  change_data - changes all data except "location, legal_documents"
  change_password
  change_image
  change_location
  change_legal_documents
  optional:
  change_phone
  change_اي حاجة موجوده في الجدول
// a presistant socket are placed here

respond to a request 
*/

/*
Guest/anyUser:
get_pharmacies

Postman for testing
*/










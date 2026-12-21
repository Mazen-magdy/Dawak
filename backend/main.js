import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import { createClient } from "@supabase/supabase-js";
import "dotenv/config";




import startRequestDispatchJob from "./services/startRequestDispatchJob.js";

import authRouter from "./routers/auth.router.js";
import adminRouter from "./routers/admin.router.js";
import patientRouter from "./routers/patient.router.js";
import pharmacyRouter from "./routers/pharmacy.router.js";
import requestRouter from "./routers/requests.router.js";
import getUserData from "./Controllers/getUserData.js";
import { dataListsRouter, dataListsPublicRouter } from "./routers/datalists.router.js";

const app = express();
const port = 3001;

const httpServer = createServer(app);

// Supabase 
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);


// implement socket io
const io = new Server(httpServer, {
  cors: {
    origin: [
      "http://localhost:3000",
      "https://dawak-pink.vercel.app",
    ],
    credentials: true,
  },
});

// Import socket authentication middleware
import socketAuthMiddleware from "./middlewares/socketAuthMiddleware.js";

// Apply authentication to all socket connections
io.use(socketAuthMiddleware);

io.on("connection", (socket) => {
  console.log(socket.user);
  
  // Get the authenticated user's ID and account type
  const userId = socket.user.id;
  const accountType = socket.user.user_metadata.account_type;


  
  // Create a private room for this user
  const roomName = `${accountType}_${userId}`;

  // Join the user's private room
  socket.join(roomName);

  console.log(`${accountType} connected:`, userId, ", room: ", roomName);

  socket.on("disconnect", () => {
    console.log(`${accountType} disconnected:`, userId);
  });
});

/* Enabled cron schedular  */
startRequestDispatchJob(io);


/*io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });
});*/

// Make Socket.IO available to controllers through req.io
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Make Supabase available to controllers through req.supabase
app.use((req, res, next) => {
  req.supabase = supabase;
  next();
});

app.use(cors({
  origin: ['http://localhost:3000', "https://dawak-pink.vercel.app"], // Adjust port to match your frontend dev server
  credentials: true // Allow cookies/headers if needed
}));


// Parse JSON request bodies
app.use(express.json());

//check
app.get('/', (req, res) => {
  res.send('Server is running');
})
app.get("/test", getUserData);
app.post("/", getUserData);


// Routes
app.use("/auth", authRouter);
app.use("/admin", adminRouter);
app.use("/patient", (req, res, next) => {
  console.log("Patient request received:", req.method, req.originalUrl);
  next();
});
app.use("/patient", patientRouter);
app.use("/pharmacy", pharmacyRouter);
app.use("/requests", requestRouter);

app.use("/data-lists", dataListsPublicRouter);

app.use("/data-lists", dataListsRouter);

// Start server
// app.listen(port, () => {
//   console.log(`Server Is running on http://localhost:${port}`);
// });


// start socket server 
httpServer.listen(port, () => {
  console.log(`Server Is running on http://localhost:${port}`);
});

// deploy revive comment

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
pharmacy:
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










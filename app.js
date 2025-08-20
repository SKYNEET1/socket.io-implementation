const express = require('express');
const app = express();
const http = require('http');
const server = http.createServer(app);
const path = require('path');
const { Server } = require('socket.io'); //extracting server class from socket.io
const io = new Server(server) //adding web socket to your http server , io is a Socket.IO server instance.
// const io = new Server(server,{
//     cors:{
//         origin:"http://localhost:5173",
//         methods:["GET","POST"],
//         credentials:true,
//     }
// });

require('dotenv').config();
const PORT = process.env.PORT || 3000;
let count = 0;
// socket.io req are handle here

// BASIC AND BROADCAST.
io.on('connection', (socket) => { //io is now just like you server but it is know as WebSocket server
    count++;
    socket.broadcast.emit('broadcast',{message:count + 'user conected'}); // broadcast means except the current user send the message to rest all of them.  
    console.log(`user conected with socket id: ${socket.id}`)
    socket.on('myMessage', (msg) => { // socket is the user or it holds every user that is connected to web socket and it has events and payload that client send
        const trimmedMsg = msg.trim();
        if (!msg || trimmedMsg === '') {
            io.emit('shareMsg', 'BRO WRITE SOMETHING');
        } else {
            io.emit('shareMsg', trimmedMsg);
        }
    })
    socket.on('disconnect', () => {
        count--;
        console.log('User disconnected:', socket.id);
        io.emit('shareMsg', `User ${socket.id} left the chat`); // optional: notify everyone
        socket.broadcast.emit('broadcast',{message:count + 'users conected'})
    });
})
// io.emit()  send to all clients.
// socket.emit()  send only back to the current sender.
// socket.broadcast.emit()  send to everyone except the sender.
// io.to(room).emit()  send to a room/group.

// CUSTOM NAME SPACE.
// io.on default route is '/'
const customNameSpace = io.of('/cns');
customNameSpace.on('connection',(socket)=>{
    console.log('/cns user connected');
    customNameSpace.emit('customEvent','emited from server');
    socket.on('disconnect',()=>{
        console.log('this user is disconected')
    })
})

// ROOM.
let roomId = 1;
let full = 0;
const room = io.of('/room');
room.on('connection',(socket)=>{
    console.log('user conected to the room');
    socket.join('room-'+roomId); //chanel is also know as room
    room.in('room-'+roomId).emit('conectionRoom','you are connected to the room no-'+roomId); //Useful for broadcasting to everyone with the sender.
    // socket.to(roomName).emit(event, data) same as of broadcast
    // io.to('room-1').emit('message', 'Hello room 1!'); all socket in that room can get the data
    // socket.broadcast.to('room-1').emit('message', 'Hello room without me!');
    // io.of('/room').to('room-1').emit('message', 'Hello room 1 in /room namespace!');Sends a message in a specific namespace to all clients in a room.


    // multiple room with limits
    full++;
    if(full>=2){
        full = 0;
        roomId++;
    }

    socket.on('disconnect',()=>{
        console.log('user in the room disconected');
    })
})

// http req are handle here
app.use(express.static(path.join(__dirname, 'public')))

app.get('/chat', (req, res) => {
    return res.sendFile(path.join(__dirname, 'public', 'index.html'))
})


server.listen(PORT, () => {
    console.log(`Server started at PORT ${PORT}`)
})

// preflight
// Template engine
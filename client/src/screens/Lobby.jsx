import React from 'react'
import { useCallback } from 'react';
import { useState,useEffect } from 'react'
import { useSocket } from '../context/SocketProvider';
import { useNavigate } from 'react-router-dom';
import './Lobby.css';

export default function Lobby() {
  const [email,setEmail] = useState("");
  const [room,setRoom] = useState("");
  const socket = useSocket();
  const navigate = useNavigate();
  // console.log(socket);

  const onSubmitHandler = useCallback((e)=>{
    e.preventDefault();
    socket.emit("room:join", { email, room});
  },[email,room,socket]);

  const handleJoinRoom = useCallback((data)=>{
      const {email,room}= data;
      navigate(`/room/${room}`);
  },[navigate])
  useEffect(()=>{
    socket.on('room:join',handleJoinRoom);
    return ()=>{
      socket.off('room:join',handleJoinRoom)
    }
  },[])
  return (
  <div className="lobby-page">
  <form className="lobby-form" onSubmit={onSubmitHandler}>
    <h1>Join meeting</h1>
    <div className="form-group">
      <label htmlFor="email">Email</label>
      <input
        type="email"
        id="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        required
      />
    </div>

    <div className="form-group">
      <label htmlFor="room">Meeting code</label>
      <input
        type="text"
        id="room"
        value={room}
        onChange={(e) => setRoom(e.target.value)}
        placeholder="Enter meeting code"
        required
      />
    </div>

    <button type="submit">Join</button>

  </form>
</div>
  )
}

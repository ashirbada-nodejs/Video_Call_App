import React,{useEffect,useCallback,useState} from 'react'
import { useSocket } from '../context/SocketProvider';
import ReactPlayer from "react-player";
import peer from "../service/peer";
import "./RoomPage.css"

export default function RoomPage() {
  const socket = useSocket();
  const [remoteSocketId,setRemoteSocketId] = useState(null);
  const [myStream , setMyStream] = useState(null);
  const [remoteStream , setRemoteStream] = useState(null);
  const [isMicOn, setIsMicOn] = useState(true);

  
  const handleUserJoined = useCallback(({email,id})=>{
    console.log(`Email ${email} joined room`);
    setRemoteSocketId(id);
  },[])
  const handleCallUser = useCallback(async ()=>{
      const stream = await navigator.mediaDevices.getUserMedia({audio : true , video : true});
      const offer = await peer.getOffer();
      socket.emit("user:call",{to : remoteSocketId , offer} )
      setMyStream(stream);
  },[remoteSocketId,socket])
  const handleIncomingCall = useCallback(async ({from,offer})=> {
    setRemoteSocketId(from);
    const stream = await navigator.mediaDevices.getUserMedia({audio : true , video : true});
    setMyStream(stream);
    console.log("incoming call",from,offer);
    const ans = await peer.getAnswer(offer)
    socket.emit('call:accepted',{to : from ,ans});
  },[socket])
  const sendStreams =()=>{
     for (const track of myStream.getTracks()){
          peer.peer.addTrack(track , myStream)
      }
  }
  const toggleMic = () => {
  if (!myStream) return;

  const audioTrack = myStream.getAudioTracks()[0];
  audioTrack.enabled = !audioTrack.enabled;

  setIsMicOn(audioTrack.enabled);
};

  const handleCallAccepted = useCallback(async ({from,ans})=>{
        await peer.setLocalDescription(ans);
        console.log('Call Accepted!');
  },[myStream])
  const handleNegoNeeded = useCallback(async ()=>{
      const offer = await peer.getOffer();
      socket.emit('peer:nego:needed',{offer ,to : remoteSocketId})
    },[remoteSocketId,socket] )
  const handleNegoNeededIncoming = useCallback(async ({from,offer})=>{
    const ans =await peer.getAnswer(offer);
    socket.emit('peer:nego:done', { to : from ,ans});
  },[socket])
  const handleNegoNeededFinal = useCallback(async ({ans})=>{
    await peer.setLocalDescription(ans)
  },[])
  useEffect(()=>{
    peer.peer.addEventListener('negotiationneeded',handleNegoNeeded)
    return ()=> {
      peer.peer.removeEventListener('negotiationneeded',handleNegoNeeded)
    }
  },[handleNegoNeeded])
  useEffect(()=>{
    peer.peer.addEventListener('track',async ev =>{
      const [remoteStream] = ev.streams
      setRemoteStream(remoteStream)
    })
  },[])
  useEffect(()=> {
    socket.on('user:joined',handleUserJoined);
    socket.on("incoming:call",handleIncomingCall)
    socket.on("call:accepted",handleCallAccepted)
    socket.on('peer:nego:needed',handleNegoNeededIncoming)
    socket.on('peer:nego:final',handleNegoNeededFinal)
    return ()=> {
      socket.off('user:joined',handleUserJoined);
      socket.off("incoming:call",handleIncomingCall);
      socket.off("call:accepted",handleCallAccepted)
      socket.off('peer:nego:needed',handleNegoNeededIncoming)
      socket.off('peer:nego:final',handleNegoNeededFinal)
    }
  },[socket,handleUserJoined,handleIncomingCall,handleCallAccepted,handleNegoNeededIncoming,handleNegoNeededFinal])
  return (
<div className="room-page">
  <div className="status-bar">
    <span className={`status-dot ${remoteSocketId ? "online" : "offline"}`}></span>
    <h4>{remoteSocketId ? "Connected" : "Waiting for participant..."}</h4>
  </div>
  <div className="video-container">
    {remoteStream ? (
      <video
        className="remote-video"
        ref={(video) => {
          if (video) video.srcObject = remoteStream;
        }}
        autoPlay
        playsInline
      />
    ) : (
      <div className="waiting-screen">
        <p>Waiting for someone to join...</p>
      </div>
    )}
    {myStream && (
      <video
        className="my-video"
        ref={(video) => {
          if (video) video.srcObject = myStream;
        }}
        autoPlay
        playsInline
      />
    )}
  </div>
  <div className="control-bar">
  {myStream && (
    <>
      <button className="control-btn" onClick={sendStreams}>
        📡 Share Stream
      </button>

      <button className="control-btn" onClick={toggleMic}>
        {isMicOn ? "🎤 Mic On" : "🔇 Mic Off"}
      </button>
    </>
  )}

  {remoteSocketId && (
    <button className="control-btn call-btn" onClick={handleCallUser}>
      📞 Call
    </button>
  )}
</div>

</div>

  )
}

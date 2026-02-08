import { LocalVideoTrack, RemoteVideoTrack } from "livekit-client";
import { useEffect, useRef } from "react";

interface VideoComponentProps {
    track: LocalVideoTrack | RemoteVideoTrack;
    participantIdentity: string;
    local?: boolean;
}

function VideoComponent({ track, participantIdentity, local = false }: VideoComponentProps) {
    const videoElement = useRef<HTMLVideoElement | null>(null);

    console.log("VideoComponent render - track:", track, "participantIdentity:", participantIdentity);

    useEffect(() => {
        console.log("VideoComponent useEffect - videoElement:", videoElement.current);
        if (videoElement.current) {
            console.log("Attaching track to video element");
            track.attach(videoElement.current);
        }

        return () => {
            console.log("Detaching track");
            track.detach();
        };
    }, [track]);

    return (
        <div 
            id={"camera-" + participantIdentity} 
            className="relative bg-[#3b3b3b] rounded-md overflow-hidden w-full aspect-[9/16] min-[480px]:aspect-video"
        >
            <div className="absolute top-0 left-0 z-10">
                <p className="bg-[#f8f8f8] m-0 px-1.5 py-0.5 text-[#777777] text-xs font-bold rounded-br-sm shadow-sm">
                    {participantIdentity + (local ? " (You)" : "")}
                </p>
            </div>

            <video
                ref={videoElement}
                id={track.sid}
                className="w-full h-full object-cover"
                autoPlay
                playsInline
                muted={local}
            ></video>
        </div>
    );
}

export default VideoComponent;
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
        /* .video-container: 상대 위치, 배경색, 둥근 모서리, 비율 설정 */
        /* aspect-video(16/9)가 기본이며, 모바일(480px 미만) 대응을 위해 aspect-[9/16] 추가 */
        <div 
            id={"camera-" + participantIdentity} 
            className="relative bg-[#3b3b3b] rounded-md overflow-hidden w-full aspect-[9/16] min-[480px]:aspect-video"
        >
            {/* .participant-data: 절대 위치 설정 */}
            <div className="absolute top-0 left-0 z-10">
                {/* p 태그 스타일: 배경색, 폰트 설정, 오른쪽 아래만 둥글게 */}
                <p className="bg-[#f8f8f8] m-0 px-1.5 py-0.5 text-[#777777] text-xs font-bold rounded-br-sm shadow-sm">
                    {participantIdentity + (local ? " (You)" : "")}
                </p>
            </div>

            {/* video 태그: 부모 크기에 꽉 차게 설정 */}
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
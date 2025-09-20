import { useEffect, useRef, useState, useLayoutEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ZegoUIKitPrebuilt } from "@zegocloud/zego-uikit-prebuilt";
import { showErrorToast } from "../../../utils/toast";
import Oops from "./Oops";
import { t } from "i18next";
import { Button } from "../../../components/ui/button";
import { getScheduleInfo, verifyMeeting } from "../../../apis/publicPortalApis";
import { ToastContainer } from "react-toastify";


export function OnlineRoom() {
  const [hasError, setHasError] = useState<boolean>(false);
  const [isReady, setIsReady] = useState<boolean>(false);
  const meetingContainerRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const zegoInstance = useRef<any>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Use layout effect to ensure DOM is ready before initialization
  useLayoutEffect(() => {
    if (meetingContainerRef.current) {
      // Give the DOM time to fully render
      setTimeout(() => {
        setIsReady(true);
      }, 300);
    }
  }, [meetingContainerRef.current]);

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const scheduleId = queryParams.get("scheduleId");

    if (scheduleId && isReady) { // Only proceed when DOM is ready
      const initMeeting = async () => {
        // Step 1: Verify if the user is allowed to join the meeting
        try {
          const response = await verifyMeeting(scheduleId);
          if (!response.success) {
            showErrorToast("You don't have permission to join this room.");
            setHasError(true);
            return;
          }
          const userData = response.result;
          console.log("User data:", userData);
          if (!userData?.meetingRoomId || !userData?.userId || !userData?.username) {
            showErrorToast("Missing required user information");
            setHasError(true);
            return;
          }

          // Step 2: Proceed to join the room if verification passes
          if (!meetingContainerRef.current) return;

          const appID: number = Number(import.meta.env.VITE_ZEGO_APP_ID);
          const serverSecret = import.meta.env.VITE_ZEGO_SERVER_SECRET;

          if (!appID || !serverSecret) {
            showErrorToast("Missing appID or serverSecret");
            setHasError(true);
            return;
          }

          try {
            const kitToken = ZegoUIKitPrebuilt.generateKitTokenForTest(
              appID,
              serverSecret,
              userData.meetingRoomId,
              userData.userId,
              userData.username
            );

            const zp = ZegoUIKitPrebuilt.create(kitToken);
            zegoInstance.current = zp;

            // Add a container check right before joining
            if (!meetingContainerRef.current) {
              showErrorToast("Cannot create meeting room - missing container");
              setHasError(true);
              return;
            }

            zp.joinRoom({
              container: meetingContainerRef.current,
              scenario: {
                mode: ZegoUIKitPrebuilt.OneONoneCall,
              },
              // Disable initial audio and video to avoid permission issues
              turnOnCameraWhenJoining: false,
              turnOnMicrophoneWhenJoining: false,
              showMyCameraToggleButton: true,
              showMyMicrophoneToggleButton: true,
              showAudioVideoSettingsButton: true,
              sharedLinks: [], // Disable sharing to avoid popup issues
              preJoinViewConfig: {
                title: "Check your devices before joining",
              },
              onLeaveRoom: () => {
                console.log("Left room via Zego UI");
                cleanupAndNavigate();
              }
            });

            try {
              const data = await getScheduleInfo(scheduleId);
              const endTime = data.result.endTime;

              const endTimeMs = new Date(endTime).getTime();
              const now = new Date().getTime();
              const delay = endTimeMs - now;

              if (isNaN(endTimeMs)) {
                console.error("Invalid endTime format");
                showErrorToast("Invalid time format");
                setHasError(true);
                return;
              }

              if (delay > 0) {
                timeoutRef.current = setTimeout(() => {
                  console.log("Meeting ended, leaving room");
                  cleanupAndNavigate();
                }, delay);
              } else {
                console.log("End time has passed, leaving room immediately");
                cleanupAndNavigate();
              }
            } catch (error) {
              console.error("Failed to fetch endTime:", error);
              showErrorToast("Cannot get class end time");
              setHasError(true);
            }
          } catch (zegoError) {
            console.error("Zego initialization error:", zegoError);
            showErrorToast("Cannot initialize meeting room");
            setHasError(true);
            return;
          }
        } catch (error) {
          console.error("Verification failed:", error);
          showErrorToast("Cannot verify participation rights");
          setHasError(true);
          return;
        }
      };

      initMeeting();

      return () => {
        cleanupAndNavigate();
      };
    } else if (!scheduleId) {
      setHasError(true);
    }
  }, [location, isReady]); // Add isReady to dependencies

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        console.log("Escape key pressed");
        handleBack();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const cleanupAndNavigate = () => {
    console.log("Cleaning up media and navigating");

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (zegoInstance.current) {
      try {
        zegoInstance.current.destroy();
        zegoInstance.current = null;
      } catch (error) {
        console.error("Error destroying Zego instance:", error);
      }
    }

    // Try to release media devices, but don't make it blocking
    try {
      navigator.mediaDevices.getUserMedia({ audio: true, video: true })
        .then((stream) => {
          stream.getTracks().forEach((track) => {
            track.stop();
          });
        })
        .catch(() => {
          // Ignore errors here as we're just cleaning up
        });
    } catch (err) {
      // Ignore any errors in cleanup
    }

    navigate("/");
  };

  const handleBack = () => {
    console.log("Back button clicked");
    cleanupAndNavigate();
  };

  if (hasError) {
    return <Oops message={t("onlineRoom.message")} redirectPath="/" />;
  }


  return (
    <div className="relative w-[90vw] h-[90vh] mx-auto my-2.5">
      <ToastContainer />
      <Button
        onClick={handleBack}
        className="fixed top-4 right-4 bg-red-500 hover:bg-red-600 text-white z-[9999] px-3 py-1 rounded-full"
        type="button"
      >
        Exit
      </Button>
      <div
        ref={meetingContainerRef}
        className="myCallContainer w-full h-full overflow-hidden"
        style={{ minHeight: "600px" }}
      />
    </div>
  );
}
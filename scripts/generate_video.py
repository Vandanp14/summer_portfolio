import os
import subprocess
from PIL import Image, ImageFilter, ImageEnhance

images_dir = "public/images/night-fury"
output_dir = "scratch/frames"
os.makedirs(output_dir, exist_ok=True)

# Load the 6 keyframes
keyframes = []
for i in range(1, 7):
    path = os.path.join(images_dir, f"frame_{i}.jpg")
    img = Image.open(path).convert("RGB")
    img = img.resize((1280, 720), Image.Resampling.LANCZOS)
    keyframes.append(img)

# Total frames to generate for a silky 6-second video @ 30fps
total_frames = 180
segments = len(keyframes) - 1
frames_per_seg = total_frames // segments

frame_count = 0
for seg in range(segments):
    img_a = keyframes[seg]
    img_b = keyframes[seg + 1]
    
    for f in range(frames_per_seg):
        t = f / float(frames_per_seg)
        # Smoothstep curve for organic deceleration/acceleration between keyframes
        ease_t = t * t * (3.0 - 2.0 * t)
        
        # Blend images
        blended = Image.blend(img_a, img_b, ease_t)
        
        # Save frame
        frame_filename = os.path.join(output_dir, f"frame_{frame_count:04d}.png")
        blended.save(frame_filename)
        frame_count += 1

# Append last frame to close loop
last_img = keyframes[-1]
frame_filename = os.path.join(output_dir, f"frame_{frame_count:04d}.png")
last_img.save(frame_filename)

print(f"Generated {frame_count+1} frames in {output_dir}")

# Encode to H.264 MP4 with ffmpeg
mp4_path = "public/videos/night-fury-flight.mp4"
webm_path = "public/videos/night-fury-flight.webm"

cmd_mp4 = [
    "/opt/homebrew/bin/ffmpeg", "-y",
    "-framerate", "30",
    "-i", f"{output_dir}/frame_%04d.png",
    "-c:v", "libx264",
    "-preset", "slow",
    "-crf", "18",
    "-pix_fmt", "yuv420p",
    mp4_path
]

cmd_webm = [
    "/opt/homebrew/bin/ffmpeg", "-y",
    "-framerate", "30",
    "-i", f"{output_dir}/frame_%04d.png",
    "-c:v", "libvpx-vp9",
    "-crf", "28",
    "-b:v", "0",
    webm_path
]

print("Encoding MP4...")
subprocess.run(cmd_mp4, check=True)
print("Encoding WebM...")
subprocess.run(cmd_webm, check=True)

print("Video generation complete!")

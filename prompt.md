1. Introduction
This project involves the design and development of a web-based application that allows users to upload their own video and audio files and create private sharing rooms for group media consumption. Each room enables multiple users to access the same media content while maintaining coordinated playback across different devices. The system streams the media directly to each user’s device from a common source while keeping the playback states aligned using a centralized synchronization mechanism.

2. Background & Problem Statement
With the increasing demand for shared digital experiences, there is a need for a platform that supports coordinated media viewing without heavy bandwidth usage or dependency on a single user’s network. In shared environments, differences in network speed, latency, device performance, and packet loss often cause playback mismatches.
Unlike screensharing platforms such as Meet or Teams, this project does not transmit video frames. Instead, it synchronizes playback states across independent media players, allowing high-quality content consumption with minimal bandwidth usage. The key innovation is a fault-tolerant synchronization engine that maintains consistency despite network jitter, latency and packet loss.

3. Project Objectives
•	To develop a web application that allows users to upload and share video and audio files within private rooms.
•	Account creation and login functionality
•	Media storage
•	The website will also function as a limited-capacity personal media storage platform similar to a private gallery. Registered users will be able to upload a selected number of video and audio files to their account, store them securely, and access them later from any device. These stored media files can be shared into any room created by the user or other participants, but only with the file owner’s permission. Users will also have the ability to delete their uploaded content at any time. This feature supports cross-device continuity, allowing a user to upload media from one device (such as a laptop) and watch it later on another (such as a mobile phone). The platform will support both registered user access and guest access. Guest users will be allowed to join rooms and participate in shared viewing but will not have the ability to upload or store media files.
•	To implement live reactions and an integrated chat system alongside the media player for interactive engagement.
•	To design and implement real-time playback drift detection with network-quality-based synchronization adjustments (which makes it unique from other screen sharing platforms like gmeet / teams).
•	To support multi-device continuity so users can switch devices while staying aligned with the same session.
•	To provide download access for all media content to authorized users.
•	The website is compatible and scalable in multiple devices (phones, laptops) and browsers (edge, chrome etc.)
•	Keep same theme and format across the website


4. Scope of Work
The student will independently design the complete system architecture, implement the frontend interface, integrate the media player, and develop the synchronization logic. The work includes room creation, file upload and streaming logic, chat and reaction system integration, drift detection and correction mechanisms, multi-device session handling, and secure media download functionality. The student will also carry out testing under different network conditions and prepare full technical documentation and presentation materials.

6. Tools & Technologies
•	Frontend: Vue, HTML5, CSS, JavaScript
•	Media Handling: HTML5 Audio and Video APIs
•	Backend & Authentication: Firebase Realtime Database, Firebase Authentication
•	Web Platform: Progressive Web Application (PWA), Service Workers
•	Storage & Downloads: Firebase Storage, Browser Download APIs



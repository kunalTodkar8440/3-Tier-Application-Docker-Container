Docker Multi-Tier Application Deployment

1. Create Docker Network
docker network create student-app-network

Verify:
docker network ls

<img width="703" height="183" alt="image" src="https://github.com/user-attachments/assets/1d28b408-b3bb-48ad-ab12-7689f2bc70a4" />



2. Build PostgreSQL Image
docker build -t my-postgres-image ./database

Verify:docker build -t my-postgres-image ./database

<img width="944" height="431" alt="image" src="https://github.com/user-attachments/assets/f38aa009-6655-476a-9b0d-af7d57248ecf" />

docker images

<img width="947" height="145" alt="image" src="https://github.com/user-attachments/assets/2861621a-378e-45e9-881a-26a179cf2446" />



3. Create Volume
docker volume create pgdata

Verify:
docker volume ls

<img width="602" height="92" alt="image" src="https://github.com/user-attachments/assets/bf035dcb-03be-4dcf-84c7-34a26997de40" />



4. Run PostgreSQL Container
   
docker run -d --name postgres-db --network student-app-network -p 5432:5432 -v pgdata:/var/lib/postgresql/data my-postgres-image

Verify:
docker ps

<img width="944" height="137" alt="image" src="https://github.com/user-attachments/assets/5006bbf8-a27d-4e2a-9e9f-db26af1b5a19" />


Check Logs:
docker logs -f postgres-db

<img width="941" height="344" alt="image" src="https://github.com/user-attachments/assets/e16546e0-2508-4211-9342-fb7435ac77c1" />



5. Build Backend Image
docker build -t flask-backend ./backend

<img width="952" height="392" alt="image" src="https://github.com/user-attachments/assets/4c4ade49-835c-4332-a10c-ad93a6640382" />


Verify:
docker images

<img width="938" height="149" alt="image" src="https://github.com/user-attachments/assets/39107f8f-0f55-48b9-bf4c-718c9a34ed56" />



6. Run Backend Container
   
docker run -d --name flask-api --network student-app-network -p 5000:5000 -e DATABASE_URL=postgresql://admin:123456@postgres-db:5432/mydatabase flask-backend

Verify:
docker ps

<img width="959" height="168" alt="image" src="https://github.com/user-attachments/assets/fbc92d84-6aa9-46dc-b311-901e60d0c53c" />


Check Logs:
docker logs -f flask-api

<img width="923" height="221" alt="image" src="https://github.com/user-attachments/assets/f94241a8-81f7-48de-9cd5-dd8e4b123310" />

Test API:
curl http://localhost:5000

curl http://localhost:5000/students

<img width="939" height="77" alt="image" src="https://github.com/user-attachments/assets/6b160cf4-af9d-4edd-8b01-122b922d69f3" />



7. Build Frontend Image
docker build -t student-frontend ./frontend

<img width="953" height="221" alt="image" src="https://github.com/user-attachments/assets/20087c1a-96a3-48a8-bce5-7b961cbbc7e9" />


Verify:
docker images

<img width="670" height="100" alt="image" src="https://github.com/user-attachments/assets/7438931f-d4a9-41e0-8436-72675a759305" />


8. Run Frontend Container
docker run -d --name frontend-ui --network student-app-network -p 8080:80 student-frontend

Verify:
docker ps

<img width="959" height="206" alt="image" src="https://github.com/user-attachments/assets/d3db7ca5-ebaf-4466-ae0a-00bb2bd1b8d0" />


Check Logs:
docker logs -f frontend-ui

<img width="823" height="280" alt="image" src="https://github.com/user-attachments/assets/e9774c51-8557-4544-895e-8fba8dad3aff" />


9. Access Application (put ec2 public ip or localhost)

Frontend:
http://localhost:8080

Backend API:
http://localhost:5000

Students API:
http://localhost:5000/students

<img width="959" height="499" alt="image" src="https://github.com/user-attachments/assets/f3421772-135d-43f9-9fa6-d98a0db2f95f" />



10. Verify Container Communication
Inspect Network:
docker network inspect student-app-network

Expected Containers:
postgres-db
flask-api
frontend-ui

<img width="827" height="443" alt="image" src="https://github.com/user-attachments/assets/2ffbdeba-7250-41f0-bddf-1944ca960038" />




11. Verify Database
Connect to PostgreSQL:
docker exec -it postgres-db psql -U admin -d mydatabase

Show Tables:
\dt

Check Students:
SELECT * FROM students;

<img width="777" height="469" alt="image" src="https://github.com/user-attachments/assets/71106d3b-8056-4f90-8a34-ca4d89911761" />



12. Cleanup Commands
Stop Containers:
docker stop frontend-ui flask-api postgres-db

Remove Containers:
docker rm frontend-ui flask-api postgres-db

Remove Images:
docker image rm student-frontend flask-backend my-postgres-image

Remove Volume:
docker volume rm pgdata

Remove Network:
docker network rm student-app-network

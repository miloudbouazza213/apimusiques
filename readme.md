# generation de donnee
generation de donnée avec faker et creation d'un admin username et mdp = admin
php bin/console doctrine:fixtures:load 

# docker commande
pour construire les container :
docker-compose up -d --build

#entrer dans le conteneur php-8 ou se trouve symfony (avec l'utilisateur root car probleme de permission)
docker exec -u 0 -it container_php-8 bash



## commande utile symfony
symfony server:start
## commande utiles docker
supprimer les conteneur :
docker rm $(docker ps -aq) --force

supprimer les images docker 
docker rmi $(docker images -q)
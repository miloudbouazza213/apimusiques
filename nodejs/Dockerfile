FROM node:16-alpine
WORKDIR /var/node/
#copie du projet node dans le dossier var node
COPY --chown=33333:33333 ./client-js/package.json /var/node/

#installation des dependance
RUN npm install
#lancer le serveur express

CMD npm start

EXPOSE 4000
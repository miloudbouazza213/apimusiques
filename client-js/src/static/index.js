console.log("script loaded")
import jwt_decode from "jwt-decode";

// // recuperer le token de l'utilisateur si il existe dans la session
// if (sessionStorage.getItem("token")) {
//     var decoded = jwt_decode(sessionStorage.getItem("token"));

//     console.log(decoded.roles.includes("ROLE_ADMIN"))
// }


//----------------variable:
const conteneurPrincipal = document.getElementById("conteneur-principal")
const rowPrincipal = document.getElementById("row-principale")

//modal modif :
const modalModifTitre = document.getElementById("titre")
const modalModifArtiste = document.getElementById("artiste")
const modalModifdateSortie = document.getElementById("dateSortie")

//message
const messageConn = document.getElementById("msg-connexion")
const messageInsc = document.getElementById("msg-inscription")

//pagination
const premierePage = document.getElementById("premierePage")
const pageSuivante = document.getElementById("pageSuivante")
const pagePrec = document.getElementById("pagePrec")
const dernierePage = document.getElementById("dernierePage")


//api
const urlApi = "http://127.0.0.1:8000"


const infoUser = document.getElementById("info-user")
//button
const btnConn = document.getElementById("btnConn")
const btnInsc = document.getElementById("btnInsc")
const btnGestionUsers = document.getElementById("btnGestionUsers")


//--------------- fonction utils -------------------------

//-------------------- connexion a l'api avec username et pwd --------------------------


//fonction pour verifier si user est connecté et recuperer ses info
function recupererinfoUserSiConnecte() {
    if (sessionStorage.getItem("token")) {
        var decoded = jwt_decode(sessionStorage.getItem("token"));
        infoUser.innerHTML = "Connecté en tant que " + decoded.username

        //si admin lui donner l'acces au bouton permettant la gestion
        if (decoded.roles.includes("ROLE_ADMIN")) {
            btnGestionUsers.disabled = false
        }
        else {
            btnGestionUsers.disabled = true
        }
    }
    else{
        infoUser.innerHTML = "vous n'etes pas connecté" 
    }
}

//verifier si un user est connecté 
recupererinfoUserSiConnecte();

//connecter l'utilisateur en envoyant une requete fetch
async function connecter(username, pwd) {

    btnConn.innerHTML = '  <span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> connexion...'
    btnConn.disabled = true;

    const requestOptions = {
        method: 'POST',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            "username": username,
            "password": pwd
        })
    };

    await fetch(urlApi + "/api/login", requestOptions)
        .then(function (response) {

            //si connexion reussi
            if (response.status == 200) {
                console.log('connecté')
                return response.json()

            }

            //si connexion non authorisé
            else if (response.status == 401) {
                console.log('info invalide')
                //montrer message d'erreur
                messageConn.style.visibility = "visible";
                messageConn.innerHTML = "erreur : informations de connexion invalides"

            }
            else {
                // throw new Error(response.status)

            }
        })
        .then(data => {

            //si connexion reussi et token retourné 
            if (data.token) {
                console.log(data)
                //mettre le token en session
                sessionStorage.setItem("token", data.token)

                //fermer modal et message errreur
                var modal = bootstrap.Modal.getInstance(document.getElementById('modal-conn'))
                modal.hide();
                messageConn.style.visibility = "hidden";

                //recuperer info de l'user:
                recupererinfoUserSiConnecte();
            }

        })
        .catch(function (error) {
            console.log(error)
        });


    btnConn.innerHTML = 'se connecter'
    btnConn.disabled = false;

}

// inscrire user :

//connecter l'utilisateur en envoyant une requete fetch
async function inscrire() {

    btnInsc.innerHTML = '  <span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> inscription...'
    btnInsc.disabled = true;


    //recuperer info input
    let username = document.getElementById("i-username").value
    let plainPassword = document.getElementById("i-pwd").value


    const requestOptions = {
        method: 'POST',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(
            {
                "username": username,
                "plainPassword": plainPassword
            }
        )
    };

    await fetch(urlApi + "/api/users", requestOptions)
        .then(function (response) {

            //si inscription reussi code 201 created
            if (response.status == 201) {
                console.log('inscrit')
                return response.json()

            }

            //si uter existe
            else if (response.status == 500) {
                console.log('info invalide user existe')
                //montrer message d'erreur
                messageInsc.style.visibility = "visible";
                messageInsc.innerHTML = "erreur : username déja utilisé"

            }
            else {
                // throw new Error(response.status)

            }
        })
        .then(data => {

            console.log(data)

            //si inscription reussi connecter l'user et fermer modal
            if (data.username) {
                //afficher un message dans le conteneur principal
                rowPrincipal.insertAdjacentHTML('afterbegin',
                    '<div id="alert-success" class="alert alert-success alert-dismissible fade show" role="alert">' +
                    `l'utilisateur <strong>${username}</strong> a été créé , vous pouvez désormais vous connecter ! ` +
                    '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>' +
                    '</div>'
                )
            }

            //fermer modal et message errreur
            var modal = bootstrap.Modal.getInstance(document.getElementById('modal-inscription'))
            modal.hide();
            messageConn.style.visibility = "hidden";



        })
        .catch(function (error) {
            console.log(error)
        });


    btnInsc.innerHTML = "s'inscrire"
    btnInsc.disabled = false;

}



//fonction pour gerer les users si l'user est admin 
async function listerUsers() {
    const requestOptions = {
        method: 'GET',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + sessionStorage.getItem("token"),
        }

    };

    await fetch(urlApi + "/api/users", requestOptions)
        .then(function (response) {
            //si recuperation musdique reussi
            if (response.status == 200) {
                return response.json()
            }
        })
        .then(function (users) {

            let bodymodal = document.getElementById("body-modal-gestion")
            

            users.forEach(user => {
                let div = document.createElement('div')
                div.innerHTML = `<input value=${user.username}> <button> modifier</button>` 
                console.log(div)
                bodymodal.appendChild(div)
            });
            

        })


}


//----------------------------- gestion des musiques ---------------------------------



//fonction pour recuperer toute les musiques
async function recupererMusique() {

    console.log("recuperation des musique")
    //effacer le conteneur:
    conteneurPrincipal.innerHTML=""

    const requestOptions = {
        method: 'GET',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        }
    };


    await fetch(urlApi + "/api/musiques")
        .then(function (response) {
            //si recuperation musdique reussi
            if (response.status == 200) {
                return response.json()

            }
        })
        //traiter les donnees recuperés 
        .then(function (data) {
            console.log(data)

            // //mettre à jour la pagination
            // let pagination = data["hydra:view"]
            // premierePage.firstElementChild.setAttribute("href",pagination["hydra:first"])
            // dernierePage.firstElementChild.setAttribute("href",pagination["hydra:last"])

            // if(pagination["hydra:previous"]){
            //     pagePrec.classList.remove("disabled")
            //     pagePrec.firstElementChild.setAttribute("href",pagination["hydra:first"])

            // }else{
            //     pagePrec.classList.add("disabled")
            // }

            //lister les musiques

            data["hydra:member"].forEach(musique => {

                // convertir la date 
                let date = new Date(musique.dateSortie).toLocaleDateString("fr-FR")
                //ajouter une card contenant les info de la musique dans le conteneur principal
                rowPrincipal.insertAdjacentHTML('beforeEnd',
                    `<div class="card my-2">
            <div class="card-body">
            <div>
            <Strong>${musique.titre}</Strong> 
            <div class="ms-3">Artiste : ${musique.artiste} <br>sortie le : ${date} </div>
            </div>
              
              <div class="float-end">
                <button onclick="afficherModif(${musique.id},'${musique.titre}','${musique.artiste}','${musique.dateSortie}')" 
                type="button" data-bs-toggle="modal"
                data-bs-target="#modal-modif" class="btn btn-success">Modifier</button>
                <button onclick="supprimerMusique(${musique.id})" type="button" class="btn btn-danger">Supprimer</button>
              </div>
            </div>
          </div>`
            )


            });
        }

        )

}


//----------------supprimer une musique par son id 
async function supprimerMusique(id) {
    //verifier si user connecté :
    let token = sessionStorage.getItem("token")
    if(token) {
        // a faire

        //envoyer la requete de suppression :
        const requestOptions = {
            method: 'DELETE',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + sessionStorage.getItem("token"),
            }
        };
    
    
        await fetch(urlApi + "/api/musiques/"+id,requestOptions)
            .then(function (response) {
                //si recuperation musdique reussi
                if (response.status == 204) {
                    //afficher message success musique supprimé
                    rowPrincipal.insertAdjacentHTML('afterbegin',
                    `<div id="alert-danger" class="alert alert-success alert-dismissible fade show mx-auto" role="alert">
                    la musqiue ${id} a été supprimée !  
                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                    </div>`)

                    
            //recharger la liste des musique
            recupererMusique()
                }
                else{
                     //afficher message erreur
                     rowPrincipal.insertAdjacentHTML('afterbegin',
                    `<div id="alert-danger" class="alert alert-danger alert-dismissible fade show mx-auto" role="alert">
                     erreur lors de la suppression de la musqiue ${id}   
                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                    </div>`)
                }
            })

    }
    else {
        //afficher message d'erreur    
        rowPrincipal.insertAdjacentHTML('afterbegin',
    `<div id="alert-danger" class="alert alert-danger alert-dismissible fade show mx-auto" role="alert">
     Vous devez être connecté pour supprimer une musique !  
    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>`)
    }





}



//lancer la recuperation 
recupererMusique()

function afficherModif(id,titre,artiste,dateSortie){

    // afficher les infos dans le modale de modification 
    
//mettre la date dans le bon format pour input et corriger la date en rajoutant 1j
  let date = new Date(dateSortie)
  date.setDate(date.getDate() + 1)
  console.log(date)
modalModifTitre.value = titre
modalModifArtiste.value = artiste
modalModifdateSortie.value = date.toISOString().substr(0, 10)


}
//rendre les fonction global pour corriger le probleme de fonction non defini dans les onclick des bouton causé par webpack
window.supprimerMusique = supprimerMusique;
window.afficherModif = afficherModif;


// associer action aux bouton :
btnConn.addEventListener("click", () => connecter(document.getElementById("username").value, document.getElementById("pwd").value))
btnInsc.addEventListener("click", inscrire) 
btnGestionUsers.addEventListener("click",listerUsers)
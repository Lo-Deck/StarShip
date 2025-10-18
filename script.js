
const vertexShaderSource = `

    attribute vec3 a_VertexPosition;

    uniform mat4 u_ProjMatrix;
    uniform mat4 u_ViewMatrix;
    uniform mat4 u_ModelMatrix;

    void main(){
        gl_Position = u_ProjMatrix * u_ViewMatrix * u_ModelMatrix * vec4(a_VertexPosition, 1.0);
    }

`;


const fragmentShaderSource = `

    precision mediump float;

    void main(){
        gl_FragColor = vec4(0.8, 0.2, 0.0, 1.0);
    }

`;


const translationX = document.querySelector('#translation-x');
const translationY = document.querySelector('#translation-y');
const translationZ = document.querySelector('#translation-z');

const rotationX = document.querySelector('#rotation-x');
const rotationY = document.querySelector('#rotation-y');
const rotationZ = document.querySelector('#rotation-z');
// const radius = document.querySelector('#rotation-z');


// translationX.value = 0;
// translationY.value = -0.25;
// translationZ.value = -4.25;


// rotationX.value = 180;
// rotationY.value = 0;
// rotationZ.value = 3;


rotationX.value = 0; // avec camera centrer sur vaisseau
rotationY.value = 0;
rotationZ.value = 3;



let shipTranslationX = 0;
// let shipTranslationY = -0.25;
// let shipTranslationZ = -4.25;
let shipTranslationY = 0;
let shipTranslationZ = 0;






let shipRotationX = 0;
let shipRotationY = 0;
let shipRotationZ = 0;


let laserTranslationX = 0;
let laserTranslationY = 0;
let laserTranslationZ = 0;

let laserRotationX = 0;
let laserRotationY = 0;
let laserRotationZ = 0;




let EnnemishipTranslationX = 0;
let EnnemishipTranslationY = 0;
let EnnemishipTranslationZ = -160;







let arrayPositionLaser = [];


let gl;
let shaderProgram;
let canvas;

let bufferPositionShip;
let bufferIndicesShip;

let bufferPositionLaser;
let bufferIndicesLaser;

let bufferPositionShipEnnemi;
let bufferIndicesShipEnnemi;


let modelMatrix;
let viewMatrix;
let projectionMatrix;
let identityMatrix;


let moveUp = 0;
let moveDown = 0;
let moveRight = 0;
let moveLeft = 0;

let moveLaser = 0;

let currentTime = 0;
let previousTime = 0;



const createContext = () => {

    canvas = document.querySelector('#webgl-canvas');

    // console.log(canvas.width);
    // canvasWidth = canvas.width;

    context = canvas.getContext('webgl');

    if(!context){
        console.log('Error init WebGL');
        return null;
    }
   
    return context;

}

const createShaderFromSource = (sourceShader) => {

    let typeShader;

    if(sourceShader === vertexShaderSource){
        typeShader = gl.createShader(gl.VERTEX_SHADER);
    }
    else{
        typeShader = gl.createShader(gl.FRAGMENT_SHADER);
    }

    gl.shaderSource(typeShader, sourceShader);
    gl.compileShader(typeShader);

    if(!gl.getShaderParameter(typeShader, gl.COMPILE_STATUS)){
        console.error('Error compiling shader:', gl.getShaderInfoLog(typeShader));
        console.log('Error init Shader');
        return null;
    }

    return typeShader;

}

const createProgram = () => {

    const vertexShader = createShaderFromSource(vertexShaderSource);
    if(!vertexShader){
        console.log('Error create vertexShader ShaderProgram');
        return null;
    }

    const fragmentShader = createShaderFromSource(fragmentShaderSource);
    if(!fragmentShader){
        console.log('Error create fragmentShader ShaderProgram');
        return null;
    }


    shaderProgram = gl.createProgram();
    gl.attachShader(shaderProgram, vertexShader);
    gl.attachShader(shaderProgram, fragmentShader);

    gl.linkProgram(shaderProgram);

    if(!gl.getProgramParameter(shaderProgram, gl.LINK_STATUS)){
        console.log(`Error link program : ${gl.getProgramInfoLog(shaderProgram)}`);
        return null;
    }


    gl.validateProgram(shaderProgram);

    if(!gl.getProgramParameter(shaderProgram, gl.VALIDATE_STATUS) ){
        console.log(`Error validate program : ${gl.getProgramInfoLog(shaderProgram)}`);
        return null;
    }

    gl.useProgram(shaderProgram);


    shaderProgram.vertexAttribute = gl.getAttribLocation(shaderProgram, 'a_VertexPosition');
    // shaderProgram.textAttribute = gl.getAttribLocation(shaderProgram, 'a_textCoord');

    gl.enableVertexAttribArray(shaderProgram.vertexAttribute);
    // gl.enableVertexAttribArray(shaderProgram.textAttribute);


    shaderProgram.projMatrixLocation = gl.getUniformLocation(shaderProgram, 'u_ProjMatrix');
    shaderProgram.viewMatrixLocation = gl.getUniformLocation(shaderProgram, 'u_ViewMatrix');
    shaderProgram.modelMatrixLocation = gl.getUniformLocation(shaderProgram, 'u_ModelMatrix');


    modelMatrix = glMatrix.mat4.create();
    viewMatrix = glMatrix.mat4.create();
    projectionMatrix = glMatrix.mat4.create();
    identityMatrix = glMatrix.mat4.create();


}


/* BUFFER */

const createBufferCoords = () => {

    /* COORDS SHIP */

    bufferPositionShip = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bufferPositionShip);

    const coordsVerticesShip = [

        //front side
        -0.5, -0.5, 0.5,    //0
        0.5, -0.5, 0.5,     //1
        0.5, 0.5, 0.0,      //2
        -0.5, 0.5, 0.0,     //3

        //left side
        0.5, -0.5, 0.0,     //4

        //right side    
        -0.5, -0.5, 0.0,    //5

        //top face
        0.5, 0.5, -1.0,     //6
        -0.5, 0.5, -1.0,    //7

        //right long side
        -0.5, -0.5, -1.0,   //8

        //left long side
        0.5, -0.5, -1.0,    //9

        //back face
        0.5, -0.5, -1.0,
        -0.5, -0.5, -1.0,

        //bottom face

    ];

    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(coordsVerticesShip), gl.STATIC_DRAW);
    bufferPositionShip.size = coordsVerticesShip.length;

    /* INDICES SHIP */

    bufferIndicesShip = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufferIndicesShip);

    const coordsIndicesShip =  [
        0, 1, 2, 2, 3, 0, // front face
        1, 4, 2, // left face
        0, 3, 5, //right face
        2, 6, 7, 7, 3, 2, //top face
        5, 3, 7, 7, 8, 5, //right long side
        2, 4, 9, 9, 6, 2, //left long side
        7, 6, 10, 10, 11, 7,//back face
        0, 11, 10, 10, 1, 0//bottom face
    ];

    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(coordsIndicesShip), gl.STATIC_DRAW);
    bufferIndicesShip.size = coordsIndicesShip.length;



    /* COORDS LASER */

    bufferPositionLaser = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bufferPositionLaser);

    const coordLaser = [

        0.0, -0.05, 0.25,
        0.0, -0.05, -0.25,
        0.0, 0.05, -0.25,
        0.0, 0.05, 0.25,

        // -0.25, -0.05, 0.05,
        // -0.25, -0.05, -0.05,
        // 0.25, 0.05, -0.05,
        // 0.25, 0.05, 0.05,

        -0.05, -0.05, -0.25,
        0.05, -0.05, -0.25,
        0.05, 0.05, 0.25,
        -0.05, 0.05, 0.25,

    ];

    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(coordLaser), gl.STATIC_DRAW);
    bufferPositionLaser.size = coordLaser.length;


    /* INDICES LASER */

    bufferIndicesLaser = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufferIndicesLaser);

    const coordsIndicesLaser =  [
        0, 1, 2,
        2, 3, 0,

        4, 5, 6,
        6, 7, 4,
    ];

    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(coordsIndicesLaser), gl.STATIC_DRAW);
    bufferIndicesLaser.size = coordsIndicesLaser.length;


}


const bufferShipEnnemies = () => {

    /* COORDS SHIP ENNEMI */

    bufferPositionShipEnnemi = gl.createBuffer();    
    gl.bindBuffer(gl.ARRAY_BUFFER, bufferPositionShipEnnemi);

    const coordShipEnnemi = [

        //up face

        0.0, 0.0, 0.0, //v0

        //1st quarter
        1.0, -0.2, 0.0, //v1
        Math.sqrt(3)/2, -0.2, 0.5, //v2
        Math.sqrt(2)/2, -0.2, Math.sqrt(2)/2, //v3
        1/2, -0.2, Math.sqrt(3)/2, //v4
        0.0, -0.2, 1.0, //v5

        //2nd quarter
        -0.5, -0.2, Math.sqrt(3)/2,
        -Math.sqrt(2)/2, -0.2, Math.sqrt(2)/2,
        -Math.sqrt(3)/2, -0.2, 0.5,
        -1.0, -0.2, 0.0,

        //3rd quarter
        -Math.sqrt(3)/2, -0.2, -0.5,
        -Math.sqrt(2)/2, -0.2, -Math.sqrt(2)/2,
        -0.5, -0.2, -Math.sqrt(3)/2,
        0.0, -0.2, -1.0,

        //4th quarter
        0.5, -0.2, -Math.sqrt(3)/2,
        Math.sqrt(2)/2, -0.2, -Math.sqrt(2)/2,
        Math.sqrt(3)/2, -0.2, -0.5,
        1.0, -0.2, 0.0,


        //Bottom face

        0.0, -0.4, 0.0, //v0

        //1st quarter
        1.0, -0.2, 0.0, //v1
        Math.sqrt(3)/2, -0.2, -0.5,
        Math.sqrt(2)/2, -0.2, -Math.sqrt(2)/2,
        0.5, -0.2, -Math.sqrt(3)/2,

        //2nd quarter
        0.0, -0.2, -1.0,
        -0.5, -0.2, -Math.sqrt(3)/2,
        -Math.sqrt(2)/2, -0.2, -Math.sqrt(2)/2,
        -Math.sqrt(3)/2, -0.2, -0.5,

        //3rd quarter
        -1.0, -0.2, 0.0,
        -Math.sqrt(3)/2, -0.2, 0.5,
        -Math.sqrt(2)/2, -0.2, Math.sqrt(2)/2,
        -0.5, -0.2, Math.sqrt(3)/2,

        //4th quarter
        0.0, -0.2, 1.0,
        1/2, -0.2, Math.sqrt(3)/2,
        Math.sqrt(2)/2, -0.2, Math.sqrt(2)/2,
        Math.sqrt(3)/2, -0.2, 0.5,

        1.0, -0.2, 0.0

    ];

    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(coordShipEnnemi), gl.STATIC_DRAW);
    bufferPositionShipEnnemi.size = coordShipEnnemi.length;
    // console.log(bufferPositionShipEnnemi.size);

}


const moveShip = () => {

    // console.log(canvas.height);
    // console.log(shipTranslationY);

    if (moveUp === 1 && shipTranslationY < 2.25) {
        shipTranslationY = shipTranslationY + 0.01 * (currentTime - previousTime);
    }
    else if (moveUp === 0) {
        shipTranslationY = shipTranslationY + 0;
    }

    if (moveDown === 1 && shipTranslationY > -2.05) {
        shipTranslationY = shipTranslationY - 0.01 * (currentTime - previousTime);
    }
    else if (moveDown === 0) {
        shipTranslationY = shipTranslationY - 0;
    }


    if (moveRight === 1 && shipTranslationX > -3) {
        shipTranslationX = shipTranslationX - 0.01 * (currentTime - previousTime);
    }
    else if(moveRight === 0){
        shipTranslationX = shipTranslationX + 0;
    }

    if (moveLeft === 1 && shipTranslationX < 3) {
        shipTranslationX = shipTranslationX + 0.01 * (currentTime - previousTime);
    }
    else if (moveLeft === 0) {
        shipTranslationX -= 0;
    }

}


const listenerKey = () => {

    document.addEventListener('keydown', (event) => {

        // console.log('event.code', event.code);

        switch(event.code){

            case `ArrowUp`:
                // console.log('UP KEYDOWN');
                moveUp = 1;
                break;

            case `ArrowRight`:
                // console.log('RIGHT KEYDOWN');
                moveRight = 1;
                break;

            case `ArrowDown`:
                // console.log('DOWN KEYDOWN');
                moveDown = 1;
                break;

            case `ArrowLeft`:
                // console.log('LEFT KEYDOWN');
                moveLeft = 1;
                break;

            case `Space`:
                console.log('Space');
                moveLaser = 1; 
                break;

        }     

    });



    document.addEventListener('keyup', (event) => {

        // console.log('event.code', event.code);

        switch(event.code){

            case `ArrowUp`:
                // console.log('UP KEYUP');
                moveUp = 0;
                break;

            case `ArrowRight`:
                // console.log('RIGHT KEYUP');
                moveRight = 0;
                break;

            case `ArrowDown`:
                // console.log('DOWN KEYUP');
                moveDown = 0;
                break;

            case `ArrowLeft`:
                // console.log('LEFT KEYUP');
                moveLeft = 0;
                break;

        }     

    });


}


// let cameraAngleY = 0;
// const cameraRadius = 5.0;


const draw = (now) => {

    requestAnimationFrame(draw);

    // console.log('translationX', translationX.value);
    // console.log('translationY', translationY.value);
    // console.log('translationZ', translationZ.value);

    // console.log('rotationX', rotationX.value);
    // console.log('rotationY', rotationY.value);
    // console.log('rotationZ', rotationZ.value);

    currentTime = performance.now();

    if ( (currentTime - previousTime) >= 16.67 ) {

        moveShip();

        previousTime = currentTime;

        // glMatrix.mat4.perspective(projectionMatrix, glMatrix.glMatrix.toRadian(45), canvas.width / canvas.height, 0.1, 1000.0);
        // glMatrix.mat4.lookAt(viewMatrix, [0, 0, 2], [0, 0, 0], [0, 1, 0]);        

        glMatrix.mat4.perspective(projectionMatrix, glMatrix.glMatrix.toRadian(60), canvas.width / canvas.height, 0.1, 1000.0);


        /* CAMERA */

        const radius = Number(rotationZ.value);
        const center = [shipTranslationX, shipTranslationY, shipTranslationZ];

        //FORMULE CAMERA SPHERIQUE
            // x=r⋅cos(θ)⋅sin(ϕ)    (θ) = angle vertical et (ϕ) = angle horizontal et  r = rayon
            // y=r⋅sin(θ)
            // z=r⋅cos(θ)⋅cos(ϕ)
        
        // Calculez les angles en radians
        const angleXRad = glMatrix.glMatrix.toRadian(Number(rotationY.value));
        const angleYRad = glMatrix.glMatrix.toRadian(Number(rotationX.value));

        // Calculez la position de la caméra en coordonnées sphériques
        const eyeX = shipTranslationX + radius * Math.sin(angleYRad) * Math.cos(angleXRad);
        const eyeY = shipTranslationY + radius * Math.sin(angleXRad);
        const eyeZ = shipTranslationZ + radius * Math.cos(angleYRad) * Math.cos(angleXRad);
        const eye = [eyeX, eyeY, eyeZ];

        // glMatrix.mat4.lookAt(viewMatrix, eye, center, [0, 1, 0]); // Vue centrer sur vaisseau
        glMatrix.mat4.lookAt(viewMatrix, [0, 0, 3], [0, 0, 0], [0, 1, 0]); // Vue au centre avec 0 rotation




        /* DRAW SHIP */        

        glMatrix.mat4.identity(modelMatrix);
        glMatrix.mat4.rotate(modelMatrix, modelMatrix, Math.PI, [0, 1, 0]);
        glMatrix.mat4.translate(modelMatrix, modelMatrix, [Number(shipTranslationX), Number(shipTranslationY), Number(shipTranslationZ)]);
 
        // glMatrix.mat4.rotate(modelMatrix, modelMatrix, Number(rotationX.value) * Math.PI / 180, [1, 0, 0]);
        // glMatrix.mat4.rotate(modelMatrix, modelMatrix, Number(rotationY.value) * Math.PI / 180, [0, 1, 0]);
        // glMatrix.mat4.rotate(modelMatrix, modelMatrix, Number(rotationZ.value) * Math.PI / 180, [0, 0, 1]);

        gl.uniformMatrix4fv(shaderProgram.projMatrixLocation, gl.FALSE, projectionMatrix);
        gl.uniformMatrix4fv(shaderProgram.viewMatrixLocation, gl.FALSE, viewMatrix);
        gl.uniformMatrix4fv(shaderProgram.modelMatrixLocation, gl.FALSE, modelMatrix);

        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        gl.bindBuffer(gl.ARRAY_BUFFER, bufferPositionShip);
        gl.vertexAttribPointer(shaderProgram.vertexAttribute, 3, gl.FLOAT, gl.FALSE, 0, 0);

        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufferIndicesShip);
        gl.drawElements(gl.TRIANGLES, bufferIndicesShip.size, gl.UNSIGNED_SHORT, 0);






        /* DRAW ENNEMI SHIP */

        // console.log(bufferPositionShipEnnemi.size);

        if(EnnemishipTranslationZ < 10){
            EnnemishipTranslationZ += 0.5;
        }
        else if(EnnemishipTranslationZ >= 10){
            EnnemishipTranslationZ = -160;
        }

        console.log(EnnemishipTranslationZ);
        

        glMatrix.mat4.identity(modelMatrix); 
        glMatrix.mat4.translate(modelMatrix, modelMatrix, [Number(EnnemishipTranslationX), Number(EnnemishipTranslationY), Number(EnnemishipTranslationZ)]);
        gl.uniformMatrix4fv(shaderProgram.modelMatrixLocation, gl.FALSE, modelMatrix);

        gl.bindBuffer(gl.ARRAY_BUFFER, bufferPositionShipEnnemi);
        gl.vertexAttribPointer(shaderProgram.vertexAttribute, 3, gl.FLOAT, gl.FALSE, 0, 0);

        gl.disable(gl.CULL_FACE);
        gl.drawArrays(gl.TRIANGLE_FAN, 0, bufferPositionShipEnnemi.size / 3);
        gl.drawArrays(gl.TRIANGLE_FAN, bufferPositionShipEnnemi.size / 2 / 3 , bufferPositionShipEnnemi.size / 2 / 3);
        gl.enable(gl.CULL_FACE);






        /* DRAW LASER */

        if(moveLaser === 1 && arrayPositionLaser.length < 12){
            laserTranslationX = Number(shipTranslationX - 0.45);
            laserTranslationY = Number(shipTranslationY - 0.45);
            laserTranslationZ = Number(shipTranslationZ + 0.5);
            arrayPositionLaser.unshift([laserTranslationX, laserTranslationY, laserTranslationZ]);
            moveLaser = 0;
        }


        if(arrayPositionLaser.length <= 12){
            moveLaser = 0;
        }


        if(arrayPositionLaser.length > 0){

            // console.log(arrayPositionLaser);

            for (let i = 0; i < arrayPositionLaser.length; i++) {
                arrayPositionLaser[i][2] += 0.25;  //*********** VOIR POUR FAIRE AVANCER AVEC LE TEMPS *****************
                if(arrayPositionLaser[arrayPositionLaser.length-1][2] > 50){
                    arrayPositionLaser.pop();                
                }
            }

            arrayPositionLaser.forEach( (item, index, array) => {
                glMatrix.mat4.identity(modelMatrix);
                glMatrix.mat4.rotate(modelMatrix, modelMatrix, Math.PI, [0, 1, 0]);
                glMatrix.mat4.translate(modelMatrix, modelMatrix, [item[0], item[1], item[2]]);
                gl.uniformMatrix4fv(shaderProgram.modelMatrixLocation, gl.FALSE, modelMatrix);
                gl.disable(gl.CULL_FACE);
                gl.bindBuffer(gl.ARRAY_BUFFER, bufferPositionLaser);
                gl.vertexAttribPointer(shaderProgram.vertexAttribute, 3, gl.FLOAT, gl.FALSE, 0, 0);
                gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufferIndicesLaser);
                gl.drawElements(gl.TRIANGLES, bufferIndicesLaser.size, gl.UNSIGNED_SHORT, 0);
                gl.enable(gl.CULL_FACE);
            });


            /* DRAW LASER 2 */

            arrayPositionLaser.forEach( (item) => {
                glMatrix.mat4.identity(modelMatrix);
                glMatrix.mat4.rotate(modelMatrix, modelMatrix, Math.PI, [0, 1, 0]);
                glMatrix.mat4.translate(modelMatrix, modelMatrix, [item[0] + 0.9, item[1], item[2]]);
                gl.uniformMatrix4fv(shaderProgram.modelMatrixLocation, gl.FALSE, modelMatrix);
                gl.disable(gl.CULL_FACE);
                gl.bindBuffer(gl.ARRAY_BUFFER, bufferPositionLaser);
                gl.vertexAttribPointer(shaderProgram.vertexAttribute, 3, gl.FLOAT, gl.FALSE, 0, 0);
                gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufferIndicesLaser);
                gl.drawElements(gl.TRIANGLES, bufferIndicesLaser.size, gl.UNSIGNED_SHORT, 0);
                gl.enable(gl.CULL_FACE);
            });

        }

    }

}



const main = () => {

    gl = createContext();
    createProgram();

    createBufferCoords();

    bufferShipEnnemies();

    listenerKey();

    gl.viewport(0, 0, canvas.width, canvas.height);

    // gl.clear(gl.COLOR_BUFFER_BIT);

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    
    requestAnimationFrame(draw);  

}


main();



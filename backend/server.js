const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../frontend')));

/* Página principal */
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/login.html'));
});

/* LOGIN (VULNERABLE) */
app.post('/login', (req, res) => {
    const { correo, password } = req.body;

    // ⚠️ CONSULTA VULNERABLE A SQL INJECTION
    const sql = `SELECT * FROM estudiante 
                 WHERE correo = '${correo}' 
                 AND password = '${password}'`;

    console.log("Consulta ejecutada:", sql);

    db.query(sql, (err, result) => {
        if (err) return res.send("Error en la consulta");

        if (result.length > 0) {
            // Login correcto → redirige con mensaje
            res.redirect('/tabla.html?mensaje=correcto');
        } else {
            // Login incorrecto → vuelve al login con mensaje
            res.redirect('/login.html?mensaje=error');
        }
    });
});

/* REGISTRO (VULNERABLE) */
app.post('/register', (req, res) => {
    const { nombre, correo, password } = req.body;

    const sql = `INSERT INTO estudiante (nombre, correo, password)
                 VALUES ('${nombre}', '${correo}', '${password}')`;

    console.log("Consulta ejecutada:", sql);

    db.query(sql, (err) => {
        if (err) return res.send("Error al registrar");

        res.redirect('/');
    });
});

/* RUTA PARA MOSTRAR TABLA */
app.get('/tabla-datos', (req, res) => {

    const sql = `
        SELECT e.nombre, e.correo, c.nombre_curso, n.nota
        FROM estudiante e
        JOIN nota n ON e.id_estudiante = n.id_estudiante
        JOIN curso c ON c.id_curso = n.id_curso
    `;

    db.query(sql, (err, result) => {
        if (err) return res.send("Error al cargar datos");

        let filas = '';

        result.forEach(est => {
            filas += `
                <tr>
                    <td>${est.nombre}</td>
                    <td>${est.correo}</td>
                    <td>${est.nombre_curso}</td>
                    <td>${est.nota}</td>
                </tr>
            `;
        });

        res.send(filas);
    });
});

app.listen(3000, () => {
    console.log("Servidor en http://localhost:3000");
});
import { Alert, Button, StyleSheet, Text, TextInput, View, ScrollView, TouchableOpacity, Modal } from 'react-native'
import React, { useState, useEffect } from 'react'
import { ref, set, get } from 'firebase/database'
import { db, auth } from '../firebase/config'
import { onAuthStateChanged } from 'firebase/auth'



export default function GuardarScreen() {

    const [userId, setUserId] = useState("")
    const [videojuegos, setVideojuegos] = useState<any>(null)
    const [juegoSeleccionado, setJuegoSeleccionado] = useState("")
    const [puntaje, setPuntaje] = useState("")
    const [fecha, setFecha] = useState("")
    const [modalVisible, setModalVisible] = useState(false)

    function obtenerUsuario() {
        onAuthStateChanged(auth, (user) => {
            if (user) {
                setUserId(user.uid);
            } else {
                Alert.alert("Error", "Usuario no autenticado");
            }
        });
    }

    async function cargarVideojuegos() {
        try {
            const resp = await fetch('https://jritsqmet.github.io/web-api/videojuegos.json');
            const json = await resp.json();
            setVideojuegos(json);
        } catch (error) {
            Alert.alert("Error", "No se pudieron cargar los videojuegos");
        }
    }

    async function obtenerSiguienteScoreNumber() {
        if (!userId) return "score1";
        
        try {
            const scoresRef = ref(db, `users/${userId}/scores`);
            const snapshot = await get(scoresRef);
            
            if (!snapshot.exists()) {
                return "score1";
            }
            
            const scores = snapshot.val();
            const scoreKeys = Object.keys(scores);
            
            let maxNumber = 0;
            scoreKeys.forEach(key => {
                if (key.startsWith('score')) {
                    const number = parseInt(key.replace('score', ''));
                    if (!isNaN(number) && number > maxNumber) {
                        maxNumber = number;
                    }
                }
            });
            
            return `score${maxNumber + 1}`;
        } catch (error) {
            console.error("Error obteniendo siguiente score:", error);
            return "score1";
        }
    }

    async function guardarPuntaje() {
        if (!juegoSeleccionado.trim()) {
            Alert.alert("Error", "Debe seleccionar un videojuego");
            return;
        }
        
        if (!puntaje.trim()) {
            Alert.alert("Error", "Debe ingresar un puntaje");
            return;
        }

        const puntajeNum = parseInt(puntaje);
        if (isNaN(puntajeNum) || puntajeNum < 0 || puntajeNum > 999999) {
            Alert.alert("Error", "El puntaje debe ser un número entre 0 y 999,999");
            return;
        }

        if (!fecha.trim()) {
            Alert.alert("Error", "Debe ingresar una fecha");
            return;
        }

        const fechaRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!fechaRegex.test(fecha)) {
            Alert.alert("Error", "La fecha debe tener el formato YYYY-MM-DD");
            return;
        }

        if (!userId) {
            Alert.alert("Error", "Usuario no autenticado");
            return;
        }

        try {
            const scoreKey = await obtenerSiguienteScoreNumber();
            
            const scoreRef = ref(db, `users/${userId}/scores/${scoreKey}`);
            
            await set(scoreRef, {
                game: juegoSeleccionado,
                score: puntajeNum,
                date: fecha
            });
            
            Alert.alert("Éxito", "Puntaje guardado correctamente");
            setJuegoSeleccionado("");
            setPuntaje("");
            setFecha("");
        } catch (error) {
            Alert.alert("Error", "No se pudo guardar el puntaje");
            console.error(error);
        }
    }

    useEffect(() => {
        obtenerUsuario();
        cargarVideojuegos();
    }, []);

    return (
        <ScrollView style={styles.contenedor_p}>
            <Text style={styles.titulo}>Guardar Puntaje de Videojuego</Text>
            
            <View style={styles.seccion}>
                <Text style={styles.label}>Seleccionar Videojuego:</Text>
                <TouchableOpacity
                    style={styles.selector_juego}
                    onPress={() => setModalVisible(true)}
                >
                    <Text style={styles.selector_texto}>
                        {juegoSeleccionado || "Toca para seleccionar un videojuego"}
                    </Text>
                </TouchableOpacity>
            </View>

            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modal_overlay}>
                    <View style={styles.modal_content}>
                        <Text style={styles.modal_titulo}>Seleccionar Videojuego</Text>
                        <ScrollView style={styles.modal_lista}>
                            {videojuegos && videojuegos.videojuegos && videojuegos.videojuegos.map((juego: any, index: number) => (
                                <TouchableOpacity
                                    key={index}
                                    style={[
                                        styles.modal_juego_item,
                                        juegoSeleccionado === juego.titulo && styles.modal_juego_seleccionado
                                    ]}
                                    onPress={() => {
                                        setJuegoSeleccionado(juego.titulo);
                                        setModalVisible(false);
                                    }}
                                >
                                    <Text style={styles.modal_juego_texto}>{juego.titulo}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                        <TouchableOpacity
                            style={styles.modal_cancelar}
                            onPress={() => setModalVisible(false)}
                        >
                            <Text style={styles.modal_cancelar_texto}>Cancelar</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            <View style={styles.seccion}>
                <Text style={styles.label}>Puntaje (0 - 999,999):</Text>
                <TextInput
                    style={styles.input}
                    placeholder='Ingresa tu puntaje'
                    value={puntaje}
                    onChangeText={setPuntaje}
                    keyboardType='numeric'
                />
            </View>

            <View style={styles.seccion}>
                <Text style={styles.label}>Fecha (YYYY-MM-DD):</Text>
                <TextInput
                    style={styles.input}
                    placeholder='Ej: 2025-09-28'
                    value={fecha}
                    onChangeText={setFecha}
                />
            </View>

            <Button
                title='Guardar Puntaje'
                onPress={guardarPuntaje}
            />
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    contenedor_p: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        padding: 15,
    },
    titulo: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#2c3e50',
        textAlign: 'center',
        marginBottom: 20,
    },
    seccion: {
        backgroundColor: '#ffffff',
        padding: 15,
        borderRadius: 10,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 3,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#34495e',
        marginBottom: 10,
    },
    input: {
        borderWidth: 1,
        borderColor: '#bdc3c7',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        backgroundColor: '#ffffff',
    },
    selector_juego: {
        borderWidth: 1,
        borderColor: '#bdc3c7',
        borderRadius: 8,
        padding: 12,
        backgroundColor: '#ffffff',
    },
    selector_texto: {
        fontSize: 16,
        color: '#2c3e50',
    },
    modal_overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modal_content: {
        backgroundColor: '#ffffff',
        borderRadius: 15,
        padding: 20,
        width: '90%',
        maxHeight: '80%',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    modal_titulo: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#2c3e50',
        textAlign: 'center',
        marginBottom: 15,
    },
    modal_lista: {
        maxHeight: 400,
    },
    modal_juego_item: {
        padding: 15,
        borderWidth: 1,
        borderColor: '#e9ecef',
        borderRadius: 8,
        marginBottom: 8,
        backgroundColor: '#f8f9fa',
    },
    modal_juego_seleccionado: {
        backgroundColor: '#3498db',
        borderColor: '#2980b9',
    },
    modal_juego_texto: {
        fontSize: 16,
        color: '#2c3e50',
    },
    modal_cancelar: {
        backgroundColor: '#e74c3c',
        padding: 12,
        borderRadius: 8,
        marginTop: 15,
    },
    modal_cancelar_texto: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center',
    },
})
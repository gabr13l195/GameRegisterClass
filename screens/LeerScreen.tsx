import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Alert, Modal, TextInput } from 'react-native'
import React, { useEffect, useState } from 'react'
import { onValue, ref, set, remove } from 'firebase/database';
import { db, auth } from '../firebase/config';
import { onAuthStateChanged } from 'firebase/auth';

export default function LeerScreen() {

  const [userId, setUserId] = useState("")
  const [scores, setScores] = useState<any>({})
  const [estadisticas, setEstadisticas] = useState({
    total: 0,
    masAlto: 0,
    promedio: 0
  })
  const [modalEditarVisible, setModalEditarVisible] = useState(false)
  const [scoreEditando, setScoreEditando] = useState<any>(null)
  const [nuevoPuntaje, setNuevoPuntaje] = useState("")
  const [nuevaFecha, setNuevaFecha] = useState("")

  function obtenerUsuario() {
    onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserId(user.uid);
        leerScores(user.uid);
      } else {
        console.log("Usuario no autenticado");
      }
    });
  }

  function leerScores(uid: string) {
    const scoresRef = ref(db, `users/${uid}/scores`);
    onValue(scoresRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setScores(data);
        calcularEstadisticas(data);
      } else {
        setScores({});
        setEstadisticas({ total: 0, masAlto: 0, promedio: 0 });
      }
    });
  }

  function calcularEstadisticas(scoresData: any) {
    const scoreValues = Object.values(scoresData).map((score: any) => score.score);
    
    if (scoreValues.length === 0) {
      setEstadisticas({ total: 0, masAlto: 0, promedio: 0 });
      return;
    }

    const total = scoreValues.reduce((sum: number, score: number) => sum + score, 0);
    const masAlto = Math.max(...scoreValues);
    const promedio = Math.round(total / scoreValues.length);

    setEstadisticas({ total, masAlto, promedio });
  }

  function abrirModalEditar(scoreKey: string, score: any) {
    setScoreEditando({ key: scoreKey, data: score });
    setNuevoPuntaje(score.score.toString());
    setNuevaFecha(score.date);
    setModalEditarVisible(true);
  }

  function guardarEdicion() {
    if (!nuevoPuntaje.trim()) {
      Alert.alert("Error", "Debe ingresar un puntaje");
      return;
    }

    const puntajeNum = parseInt(nuevoPuntaje);
    if (isNaN(puntajeNum) || puntajeNum < 0 || puntajeNum > 999999) {
      Alert.alert("Error", "El puntaje debe ser un número entre 0 y 999,999");
      return;
    }

    if (!nuevaFecha.trim()) {
      Alert.alert("Error", "Debe ingresar una fecha");
      return;
    }

    const fechaRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!fechaRegex.test(nuevaFecha)) {
      Alert.alert("Error", "La fecha debe tener el formato YYYY-MM-DD");
      return;
    }

    if (!userId || !scoreEditando) {
      Alert.alert("Error", "Error al obtener datos del usuario");
      return;
    }

    try {
      const scoreRef = ref(db, `users/${userId}/scores/${scoreEditando.key}`);
      set(scoreRef, {
        game: scoreEditando.data.game,
        score: puntajeNum,
        date: nuevaFecha
      }).then(() => {
        Alert.alert("Éxito", "Puntaje actualizado correctamente");
        setModalEditarVisible(false);
        setScoreEditando(null);
        setNuevoPuntaje("");
        setNuevaFecha("");
      }).catch((error) => {
        Alert.alert("Error", "No se pudo actualizar el puntaje");
        console.error(error);
      });
    } catch (error) {
      Alert.alert("Error", "Error al actualizar el puntaje");
      console.error(error);
    }
  }

  function eliminarScore(scoreKey: string, score: any) {
    Alert.alert(
      "Confirmar Eliminación",
      `¿Estás seguro de que quieres eliminar el puntaje de ${score.game}?`,
      [
        {
          text: "Cancelar",
          style: "cancel"
        },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => {
            if (!userId) {
              Alert.alert("Error", "Usuario no autenticado");
              return;
            }

            try {
              const scoreRef = ref(db, `users/${userId}/scores/${scoreKey}`);
              remove(scoreRef).then(() => {
                Alert.alert("Éxito", "Puntaje eliminado correctamente");
              }).catch((error) => {
                Alert.alert("Error", "No se pudo eliminar el puntaje");
                console.error(error);
              });
            } catch (error) {
              Alert.alert("Error", "Error al eliminar el puntaje");
              console.error(error);
            }
          }
        }
      ]
    );
  }

  useEffect(() => {
    obtenerUsuario();
  }, [])

  return (
    <ScrollView style={styles.contenedor}>
      <Text style={styles.titulo}>Mis Puntajes</Text>
      
      {Object.keys(scores).length === 0 ? (
        <View style={styles.sin_datos}>
          <Text style={styles.sin_datos_texto}>No tienes puntajes registrados</Text>
        </View>
      ) : (
        <>
          <View style={styles.seccion_scores}>
            <Text style={styles.subtitulo}>Puntajes Registrados</Text>
            {Object.entries(scores).map(([key, score]: [string, any]) => (
              <View key={key} style={styles.tarjeta_score}>
                <Text style={styles.score_numero}>{key.toUpperCase()}</Text>
                <Text style={styles.score_juego}>Juego: {score.game}</Text>
                <Text style={styles.score_puntaje}>Puntaje: {score.score.toLocaleString()}</Text>
                <Text style={styles.score_fecha}>Fecha: {score.date}</Text>
                <View style={styles.botones_accion}>
                  <TouchableOpacity
                    style={styles.boton_editar}
                    onPress={() => abrirModalEditar(key, score)}
                  >
                    <Text style={styles.boton_texto}>Editar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.boton_eliminar}
                    onPress={() => eliminarScore(key, score)}
                  >
                    <Text style={styles.boton_texto}>Eliminar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.seccion_estadisticas}>
            <Text style={styles.subtitulo}>Estadísticas</Text>
            <View style={styles.tarjeta_estadistica}>
              <Text style={styles.estadistica_label}>Puntaje Total:</Text>
              <Text style={styles.estadistica_valor}>{estadisticas.total.toLocaleString()}</Text>
            </View>
            <View style={styles.tarjeta_estadistica}>
              <Text style={styles.estadistica_label}>Puntaje Más Alto:</Text>
              <Text style={styles.estadistica_valor}>{estadisticas.masAlto.toLocaleString()}</Text>
            </View>
            <View style={styles.tarjeta_estadistica}>
              <Text style={styles.estadistica_label}>Puntaje Promedio:</Text>
              <Text style={styles.estadistica_valor}>{estadisticas.promedio.toLocaleString()}</Text>
            </View>
          </View>
        </>
      )}

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalEditarVisible}
        onRequestClose={() => setModalEditarVisible(false)}
      >
        <View style={styles.modal_overlay}>
          <View style={styles.modal_content}>
            <Text style={styles.modal_titulo}>Editar Puntaje</Text>
            
            <View style={styles.modal_campo}>
              <Text style={styles.modal_label}>Juego:</Text>
              <Text style={styles.modal_juego_texto}>{scoreEditando?.data?.game}</Text>
            </View>

            <View style={styles.modal_campo}>
              <Text style={styles.modal_label}>Puntaje (0 - 999,999):</Text>
              <TextInput
                style={styles.modal_input}
                placeholder='Ingresa el nuevo puntaje'
                value={nuevoPuntaje}
                onChangeText={setNuevoPuntaje}
                keyboardType='numeric'
              />
            </View>

            <View style={styles.modal_campo}>
              <Text style={styles.modal_label}>Fecha (YYYY-MM-DD):</Text>
              <TextInput
                style={styles.modal_input}
                placeholder='Ej: 2023-11-20'
                value={nuevaFecha}
                onChangeText={setNuevaFecha}
              />
            </View>

            <View style={styles.modal_botones}>
              <TouchableOpacity
                style={styles.modal_boton_cancelar}
                onPress={() => setModalEditarVisible(false)}
              >
                <Text style={styles.modal_boton_texto}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modal_boton_guardar}
                onPress={guardarEdicion}
              >
                <Text style={styles.modal_boton_texto}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  contenedor: {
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
  subtitulo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#34495e',
    marginBottom: 15,
  },
  sin_datos: {
    backgroundColor: '#ffffff',
    padding: 30,
    borderRadius: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sin_datos_texto: {
    fontSize: 18,
    color: '#7f8c8d',
    textAlign: 'center',
  },
  seccion_scores: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  tarjeta_score: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  score_numero: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3498db',
    marginBottom: 8,
  },
  score_juego: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 5,
  },
  score_puntaje: {
    fontSize: 16,
    fontWeight: '600',
    color: '#27ae60',
    marginBottom: 5,
  },
  score_fecha: {
    fontSize: 14,
    color: '#7f8c8d',
    fontStyle: 'italic',
  },
  seccion_estadisticas: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  tarjeta_estadistica: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  estadistica_label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
  },
  estadistica_valor: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#27ae60',
  },
  botones_accion: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
  },
  boton_editar: {
    backgroundColor: '#3498db',
    padding: 8,
    borderRadius: 6,
    flex: 1,
    marginRight: 5,
  },
  boton_eliminar: {
    backgroundColor: '#e74c3c',
    padding: 8,
    borderRadius: 6,
    flex: 1,
    marginLeft: 5,
  },
  boton_texto: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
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
    marginBottom: 20,
  },
  modal_campo: {
    marginBottom: 15,
  },
  modal_label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#34495e',
    marginBottom: 8,
  },
  modal_juego_texto: {
    fontSize: 16,
    color: '#2c3e50',
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  modal_input: {
    borderWidth: 1,
    borderColor: '#bdc3c7',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#ffffff',
  },
  modal_botones: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modal_boton_cancelar: {
    backgroundColor: '#95a5a6',
    padding: 12,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
  },
  modal_boton_guardar: {
    backgroundColor: '#27ae60',
    padding: 12,
    borderRadius: 8,
    flex: 1,
    marginLeft: 10,
  },
  modal_boton_texto: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
})
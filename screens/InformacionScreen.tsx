import { onAuthStateChanged, signOut } from 'firebase/auth';
import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Modal } from 'react-native'
import { auth, db } from '../firebase/config';
import { onValue, ref } from 'firebase/database';
import { Button } from 'react-native';

export default function InformacionScreen({ navigation }: any) {

  const [id, setid] = useState("")
  const [usuario, setusuario] = useState({
    nombre: "",
    edad: 0
  })
  const [data, setData] = useState<any>(null)
  const [juegoSeleccionado, setJuegoSeleccionado] = useState<any>(null)

  function cargarUsuario() {
    onAuthStateChanged(auth, (user) => {
      if (user) {
        const uid = user.uid;
        // console.log(uid);
        leerUsuario(uid)

      } else {
        // console.log("Usuario no logueado");
      }
    });
  }

  function leerUsuario(id: string) {
    const starCountRef = ref(db, 'perfiles/' + id);
    onValue(starCountRef, (snapshot) => {
      const data = snapshot.val();
      setusuario(data)
      // console.log(data);

    });
  }

  function cerrarSesion() {
    signOut(auth).then(() => {
      navigation.navigate("Login")
      // Sign-out successful.
    }).catch((error) => {
      // An error happened.
    });
  }

  useEffect(() => {
    cargarUsuario();
    // leerUsuario(id);

    async function cargar() {
      const resp = await fetch('https://jritsqmet.github.io/web-api/videojuegos.json');
      const json = await resp.json();
      setData(json);
    }
    cargar()

    //console.log(data);

  }, []);

  return (
    <ScrollView style={styles.contenedor_p}>
      <View style={styles.seccion_usuario}>
        <Text style={styles.titulo_seccion}>Información del Usuario</Text>
        <Text style={styles.texto}>Nombre: {usuario.nombre}</Text>
        <Text style={styles.texto}>Edad: {usuario.edad}</Text>
        <Button
          title='Cerrar sesion'
          onPress={() => cerrarSesion()}
        />
      </View>

      <View style={styles.seccion_videojuegos}>
        <Text style={styles.titulo_seccion}>Videojuegos Disponibles</Text>
        {data && data.videojuegos && data.videojuegos.map((juego: any, index: number) => (
          <TouchableOpacity 
            key={index} 
            style={styles.tarjeta_juego}
            onPress={() => setJuegoSeleccionado(juego)}
          >
            <Image 
              source={{ uri: juego.imagen }} 
              style={styles.imagen_juego}
              resizeMode="cover"
            />
            <View style={styles.info_juego}>
              <Text style={styles.titulo_juego}>{juego.titulo}</Text>
              <Text style={styles.precio_juego}>Precio: ${juego.precio}</Text>
              <Text style={styles.plataforma_juego}>
                Plataforma: {juego.plataforma.join(', ')}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {juegoSeleccionado && (
        <Modal
          animationType="fade"
          transparent={true}
          visible={juegoSeleccionado !== null}
          onRequestClose={() => setJuegoSeleccionado(null)}
        >
          <View style={styles.imagen_overlay}>
            <View style={styles.imagen_content}>
              <Image 
                source={{ uri: juegoSeleccionado.imagen }} 
                style={styles.imagen_grande}
                resizeMode="contain"
              />
              <Text style={styles.imagen_titulo}>{juegoSeleccionado.titulo}</Text>
              <TouchableOpacity
                style={styles.imagen_cerrar}
                onPress={() => setJuegoSeleccionado(null)}
              >
                <Text style={styles.imagen_cerrar_texto}>Cerrar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  contenedor_p: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 15,
  },
  seccion_usuario: {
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
  seccion_videojuegos: {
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
  titulo_seccion: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
    textAlign: 'center',
    marginBottom: 15,
  },
  texto: {
    fontSize: 18,
    fontWeight: '600',
    color: '#34495e',
    textAlign: 'center',
    marginBottom: 10,
  },
  tarjeta_juego: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#e9ecef',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  imagen_juego: {
    width: 80,
    height: 100,
    borderRadius: 8,
    marginRight: 15,
  },
  info_juego: {
    flex: 1,
    justifyContent: 'center',
  },
  titulo_juego: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 5,
  },
  precio_juego: {
    fontSize: 14,
    fontWeight: '600',
    color: '#27ae60',
    marginBottom: 3,
  },
  plataforma_juego: {
    fontSize: 12,
    color: '#7f8c8d',
    fontStyle: 'italic',
  },
  imagen_overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagen_content: {
    alignItems: 'center',
    padding: 20,
  },
  imagen_grande: {
    width: 300,
    height: 400,
    borderRadius: 15,
    marginBottom: 20,
  },
  imagen_titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 20,
  },
  imagen_cerrar: {
    backgroundColor: '#e74c3c',
    padding: 12,
    borderRadius: 8,
    paddingHorizontal: 30,
  },
  imagen_cerrar_texto: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
})
import { Alert, StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native'
import React, { useState } from 'react'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { TextInput } from 'react-native-gesture-handler';
import { auth, db } from '../firebase/config';
import { ref, set } from 'firebase/database';

export default function RegisterScreen({ navigation }: any) {


  const [email, setemail] = useState("")
  const [contrasenia, setcontrasenia] = useState("")
  const [nombre, setnombre] = useState("")
  const [edad, setedad] = useState(0)


  function registro() {
    createUserWithEmailAndPassword(auth, email, contrasenia)
      .then((userCredential) => {
        // Signed up 
        const user = userCredential.user;
        guardar(user.uid)
        navigation.navigate("Login")
        // ...
      })
      .catch((error) => {
        const errorCode = error.code;
        const errorMessage = error.message;
        Alert.alert(errorMessage, errorCode)
        // ..
      });
  }

  function guardar(uid: String) {
    set(ref(db, 'perfiles/' + uid), {
      nombre: nombre,
      email: email,
      edad: edad
    });
  }


  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Crear Cuenta</Text>
        
        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Nombre Completo</Text>
            <TextInput
              placeholder='Ingresa tu nombre completo'
              onChangeText={(texto) => setnombre(texto)}
              style={styles.textInput}
              autoCapitalize='words'
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Edad</Text>
            <TextInput
              placeholder='Ingresa tu edad'
              onChangeText={(texto) => setedad(+texto)}
              style={styles.textInput}
              keyboardType='numeric'
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              placeholder='Ingresa tu email'
              onChangeText={(texto) => setemail(texto)}
              style={styles.textInput}
              keyboardType='email-address'
              autoCapitalize='none'
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Contraseña</Text>
            <TextInput
              placeholder='Ingresa tu contraseña'
              onChangeText={(texto) => setcontrasenia(texto)}
              style={styles.textInput}
              secureTextEntry={true}
            />
          </View>

          <TouchableOpacity
            style={styles.registerButton}
            onPress={() => registro()}
          >
            <Text style={styles.registerButtonText}>Crear Cuenta</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.loginLink}
            onPress={() => navigation.navigate("Login")}
          >
            <Text style={styles.loginText}>
              ¿Ya tienes cuenta? <Text style={styles.loginLinkText}>Inicia sesión aquí</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2c3e50',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: '#7f8c8d',
    textAlign: 'center',
    marginBottom: 40,
  },
  form: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 30,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#34495e',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 2,
    borderColor: '#e9ecef',
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    backgroundColor: '#ffffff',
    color: '#2c3e50',
  },
  registerButton: {
    backgroundColor: '#27ae60',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#27ae60',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  registerButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loginLink: {
    marginTop: 20,
    alignItems: 'center',
  },
  loginText: {
    fontSize: 16,
    color: '#7f8c8d',
  },
  loginLinkText: {
    color: '#27ae60',
    fontWeight: 'bold',
  },
})
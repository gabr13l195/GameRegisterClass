import React from 'react'
import GuardarScreen from '../screens/GuardarScreen';
import LeerScreen from '../screens/LeerScreen';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from '../auth/LoginScreen';
import RegisterScreen from '../auth/RegisterScreen';
import InformacionScreen from '../screens/InformacionScreen';

const Stack = createStackNavigator();




const Tab = createBottomTabNavigator();

function MyTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Inicio"
    >
      <Tab.Screen name="Inicio" component={InformacionScreen} />
      <Tab.Screen name="Guardar Juego" component={GuardarScreen} />
      <Tab.Screen name="Puntajes" component={LeerScreen} />

      
    </Tab.Navigator>
  );
}


function MyStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Registro" component={RegisterScreen} />
      <Stack.Screen name="Tabs" component={MyTabs} />
    </Stack.Navigator>
  );
}

export function NavegadorBottomtTab() {
  return (
    <NavigationContainer>
      <MyTabs />
    </NavigationContainer>
  )
}

export default function NavegadorStack() {
  return (
    <NavigationContainer>
      <MyStack />
    </NavigationContainer>
  )
}

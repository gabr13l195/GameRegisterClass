import { Image, StyleSheet, Text, View } from 'react-native'
import React from 'react'

export default function Tarjeta(props: any) {

    return (
        <View>
            <Text>Nombre: {props.info.nombre}</Text>
            <Text>{props.info.descripcion}</Text>
            <Image
                source={{ uri: props.info.url }}
                style={styles.img}
            />
        </View>
    )
}

const styles = StyleSheet.create({

    img: {
        width: 300,
        height: 300,
        borderRadius: 20
    },
    container: {
        backgroundColor: '#9e1717ff',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1

    }
})
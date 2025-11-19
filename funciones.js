export const saludar = () => {
    console.log("saludar")
}

export const servidorIniciado = () => {
    console.log("Servidor en ejecucion")
}

export const estudiantes = (req, res) => {
    const listado_estudiantes = ["miguel", "andrea", "gabriel"]
    res.json(listado_estudiantes)
}
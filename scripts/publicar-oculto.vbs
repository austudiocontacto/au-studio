' Corre la publicación automática del portafolio sin abrir ventanas (la usa la tarea programada de Windows).
CreateObject("WScript.Shell").Run """C:\Program Files\nodejs\node.exe"" ""F:\WEBS\portafolio\scripts\publicar.mjs""", 0, False

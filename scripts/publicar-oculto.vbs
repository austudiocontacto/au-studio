' Corre la publicación automática del portafolio sin abrir ventanas (la usa la tarea programada de Windows).
Dim carpeta : carpeta = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)
CreateObject("WScript.Shell").Run """C:\Program Files\nodejs\node.exe"" """ & carpeta & "\publicar.mjs""", 0, False

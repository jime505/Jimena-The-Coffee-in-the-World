from flask import Flask, render_template, request

app = Flask(__name__)


@app.route("/", methods=["GET", "POST"])
def inicio():
    mensaje_enviado = None
    if request.method == "POST":
        mensaje_enviado = "Formulario recibido correctamente."
    return render_template("index.html", mensaje_enviado=mensaje_enviado)


if __name__ == "__main__":
    app.run(debug=True)
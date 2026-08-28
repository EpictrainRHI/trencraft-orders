from flask import Flask, send_from_directory
import os

app = Flask(__name__, static_folder='.')
PORT = int(os.environ.get('PORT', 5000))

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    # Serve static files if they exist, otherwise fallback to index.html (SPA)
    if path and os.path.exists(path):
        return send_from_directory('.', path)
    return send_from_directory('.', 'index.html')

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=PORT)

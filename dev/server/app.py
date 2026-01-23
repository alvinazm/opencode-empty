import os
import base64
import time
import json
import requests
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv(dotenv_path='/Users/azm/opencode/dev/.env')

app = Flask(__name__)
CORS(app)

LOG_FILE = '/tmp/aliyun.log'

def log(msg):
    with open(LOG_FILE, 'a') as f:
        f.write(f"{time.strftime('%Y-%m-%d %H:%M:%S')} - {msg}\n")

DASHSCOPE_API_KEY = os.getenv('DASHSCOPE_API_KEY')
API_URL = "https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation"

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'ok', 'message': 'Server is running'})

@app.route('/api/transcribe', methods=['POST'])
def transcribe():
    try:
        data = request.json
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        file_base64 = data.get('fileBase64')
        mime_type = data.get('mimeType', 'audio/mp3')
        
        if not file_base64:
            return jsonify({'error': 'fileBase64 is required'}), 400
        
        file_content = base64.b64decode(file_base64)
        
        mime_map = {
            'audio/mp3': 'audio/mpeg',
            'audio/mpeg': 'audio/mpeg',
            'audio/wav': 'audio/wav',
        }
        correct_mime = mime_map.get(mime_type, 'audio/mpeg')
        
        data_uri = f"data:{correct_mime};base64,{file_base64}"
        
        result = transcribe_audio(data_uri)
        
        if result.get('success'):
            return jsonify({'success': True, 'text': result.get('text', '')})
        else:
            return jsonify({'success': False, 'error': result.get('error', 'Transcription failed')}), 500
            
    except Exception as e:
        log(f"Transcription error: {str(e)}")
        return jsonify({'error': str(e)}), 500

def transcribe_audio(data_uri):
    log("=" * 50)
    log("TRANSCRIBE START")
    log(f"Data URI length: {len(data_uri)}")
    
    headers = {
        "Authorization": f"Bearer {DASHSCOPE_API_KEY}",
        "Content-Type": "application/json"
    }
    
    payload = {
        "model": "qwen3-asr-flash",
        "input": {
            "messages": [
                {
                    "role": "system",
                    "content": [{"text": ""}]
                },
                {
                    "role": "user",
                    "content": [{"audio": data_uri}]
                }
            ]
        },
        "parameters": {
            "result_format": "message",
            "asr_options": {
                "enable_itn": False
            }
        }
    }
    
    log(f"URL: {API_URL}")
    
    try:
        response = requests.post(API_URL, headers=headers, json=payload, timeout=60)
        result = response.json()
        
        log(f"Response Status: {response.status_code}")
        log(f"Response Body: {json.dumps(result)[:500]}")
        log("=" * 50)
        
        if response.status_code == 200:
            try:
                text = result.get('output', {}).get('choices', [{}])[0].get('message', {}).get('content', '')
                if isinstance(text, list):
                    text = ''.join([item.get('text', '') for item in text])
                return {'success': True, 'text': text}
            except Exception as e:
                log(f"Parse error: {str(e)}")
                return {'success': False, 'error': 'Failed to parse result'}
        else:
            error_msg = result.get('message', result.get('error', 'Unknown error'))
            return {'success': False, 'error': error_msg}
            
    except Exception as e:
        log(f"Request error: {str(e)}")
        return {'success': False, 'error': str(e)}

if __name__ == '__main__':
    port = int(os.getenv('SERVER_PORT', 5000))
    host = os.getenv('SERVER_HOST', '0.0.0.0')
    app.run(host=host, port=port, debug=True)

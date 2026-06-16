from flask import Flask, render_template, jsonify
import requests
from bs4 import BeautifulSoup
import xml.etree.ElementTree as ET
import logging

app = Flask(__name__)
logging.basicConfig(level=logging.INFO)

XML_FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"

def fetch_and_parse_feed():
    try:
        response = requests.get(XML_FEED_URL, timeout=15)
        response.raise_for_status()
    except Exception as e:
        logging.error(f"Error fetching BigQuery release notes XML: {e}")
        raise e

    try:
        # Parse XML
        root = ET.fromstring(response.content)
        # Atom namespace
        ns = {'atom': 'http://www.w3.org/2005/Atom'}
        
        entries = []
        for entry_node in root.findall('atom:entry', ns):
            title_node = entry_node.find('atom:title', ns)
            updated_node = entry_node.find('atom:updated', ns)
            id_node = entry_node.find('atom:id', ns)
            
            title = title_node.text.strip() if title_node is not None else "Unknown Date"
            updated = updated_node.text.strip() if updated_node is not None else ""
            entry_id = id_node.text.strip() if id_node is not None else ""
            
            # Find alternate link
            link_node = entry_node.find("atom:link[@rel='alternate']", ns)
            link = link_node.get('href') if link_node is not None else ""
            if not link:
                link_node = entry_node.find("atom:link", ns)
                link = link_node.get('href') if link_node is not None else ""
            
            content_node = entry_node.find('atom:content', ns)
            html_content = content_node.text if content_node is not None else ""
            
            # Parse HTML content
            soup = BeautifulSoup(html_content, 'html.parser')
            items = []
            current_type = None
            current_html_chunks = []
            
            for child in soup.contents:
                if child.name == 'h3':
                    if current_type and current_html_chunks:
                        raw_html = "".join(str(c) for c in current_html_chunks).strip()
                        plain_text = BeautifulSoup(raw_html, 'html.parser').get_text().strip()
                        items.append({
                            'type': current_type,
                            'content': raw_html,
                            'text': plain_text
                        })
                    current_type = child.get_text().strip()
                    current_html_chunks = []
                elif child.name is not None:
                    current_html_chunks.append(child)
                else:
                    if child.strip() and current_type:
                        current_html_chunks.append(child)
            
            # Save the last chunk
            if current_type and current_html_chunks:
                raw_html = "".join(str(c) for c in current_html_chunks).strip()
                plain_text = BeautifulSoup(raw_html, 'html.parser').get_text().strip()
                items.append({
                    'type': current_type,
                    'content': raw_html,
                    'text': plain_text
                })
            
            # Fallback if no <h3> split happened
            if not items and html_content.strip():
                plain_text = soup.get_text().strip()
                items.append({
                    'type': 'Update',
                    'content': html_content,
                    'text': plain_text
                })
            
            entries.append({
                'date': title,
                'updated': updated,
                'id': entry_id,
                'url': link,
                'items': items
            })
            
        return entries
    except Exception as e:
        logging.error(f"Error parsing BigQuery release notes XML: {e}")
        raise e

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/release-notes')
def get_release_notes():
    try:
        notes = fetch_and_parse_feed()
        return jsonify({
            'success': True,
            'data': notes
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)

import re
from flask import Flask, render_template
from essay import ESSAY
from quotes import QUOTE_MAP

app = Flask(__name__)

def split_paragraphs(text):
    #split essay on blank lines
    return [p.strip() for p in re.split(r"\n\s*\n+", text) if p.strip()]

def escape_html(text):
    #ensure html syntax
    return (
        text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    )

def wrap_quotes(text):
    """
    make quotes findable in JS
    """

    # process longer phrases first so not partially mapped
    for short, long_text in sorted(QUOTE_MAP.items(), key=lambda x: len(x[0]), reverse=True):
        pattern = re.compile(re.escape(short))

        #wrap text in span to be able to find quotes
        text = pattern.sub(
            f'<span class="quote" data-short="{short}" data-long="{long_text}">{short}</span>',
            text
        )

    return text

@app.route("/")
def index():
    paragraphs = split_paragraphs(ESSAY)
    rendered = [wrap_quotes(p) for p in paragraphs]
    return render_template("index.html", paragraphs=rendered)

if __name__ == "__main__":
    app.run(debug=True)
from flask import Flask, request, jsonify, render_template, send_from_directory
import sqlite3
import os
import uuid

app = Flask(__name__)

DB_PATH = os.path.join(os.path.dirname(__file__), "database.db")
UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "uploads")
ALLOWED_EXT = {"jpg", "jpeg", "png", "gif"}
UPLOAD_KEY = "20061125"   # 想启用口令时取消注释

os.makedirs(UPLOAD_DIR, exist_ok=True)


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS works (
                id           INTEGER PRIMARY KEY AUTOINCREMENT,
                filename     TEXT NOT NULL,
                category     TEXT NOT NULL,
                title        TEXT,
                description  TEXT,
                work_date    TEXT,
                created_at   TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)


init_db()


# ---------- 页面 ----------

@app.route("/")
def index():
    return send_from_directory("static", "index.html")


@app.route("/<path:filename>")
def pages(filename):
    return send_from_directory("static", filename)


@app.route("/uploads/<filename>")
def uploaded_file(filename):
    return send_from_directory(UPLOAD_DIR, filename)


# ---------- 读取接口 ----------

@app.route("/api/works")
def api_works():
    category = request.args.get("category")
    with get_db() as conn:
        if category:
            rows = conn.execute(
                "SELECT * FROM works WHERE category = ? ORDER BY id DESC",
                (category,)
            ).fetchall()
        else:
            rows = conn.execute("SELECT * FROM works ORDER BY id DESC").fetchall()

    return jsonify([
        {
            "id": r["id"],
            "src": "/uploads/" + r["filename"],
            "title": r["title"],
            "desc": r["description"],
            "date": r["work_date"],
            "category": r["category"],
        }
        for r in rows
    ])


# ---------- 上传接口 ----------

@app.route("/upload", methods=["GET", "POST"])
def upload():
    if request.method == "GET":
        return render_template("upload.html")

    # 想启用口令时，取消这两行的注释
    # if request.form.get("key") != UPLOAD_KEY:
    #     return "口令错误", 403

    file = request.files.get("image")
    category = request.form.get("category")
    if not file or not file.filename:
        return "请选择图片", 400
    if category not in {"comic", "sketch", "finished", "photos"}:
        return "分类不合法", 400

    ext = file.filename.rsplit(".", 1)[-1].lower()
    if ext not in ALLOWED_EXT:
        return "只支持 jpg / png / gif", 400

    # 用随机名存盘，避免中文名和重名
    new_name = uuid.uuid4().hex + "." + ext
    file.save(os.path.join(UPLOAD_DIR, new_name))

    with get_db() as conn:
        conn.execute(
            """INSERT INTO works (filename, category, title, description, work_date)
               VALUES (?, ?, ?, ?, ?)""",
            (new_name, category,
             request.form.get("title", ""),
             request.form.get("description", ""),
             request.form.get("date", ""))
        )

    return "上传成功"

if __name__ == "__main__":
    app.run(debug=True)
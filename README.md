# SaltySeq

SaltySeq là đồ án môn học **CS313 - Data Mining** tại UIT, xây dựng pipeline dự báo căng thẳng cây trồng do xâm nhập mặn tại 5 trạm quan trắc ở Bến Tre, ĐBSCL. Dự án kết hợp dữ liệu vệ tinh, thời tiết, đất, độ mặn, mô hình XGBoost và Sequential Pattern Mining để tạo một demo web phục vụ trình bày học thuật.

Thông tin thành viên nhóm được giữ trong báo cáo LaTeX nội bộ và không public trên repository.

## Mục Tiêu

- Xây dựng bộ dữ liệu panel theo ngày cho 5 trạm quan trắc giai đoạn 2015-2025.
- Trích xuất 46 đặc trưng đầu vào gồm địa lý, thực vật, độ mặn, khí hậu, đất và thời gian.
- Huấn luyện mô hình XGBoost có kiểm soát leakage bằng split theo thời gian.
- Dùng PrefixSpan để giải thích các chuỗi điều kiện môi trường dẫn đến cảnh báo.
- Đóng gói demo local bằng FastAPI + React để nhập dữ liệu, dự báo, xem bản đồ, giải thích đặc trưng và xuất báo cáo.

## Kết Quả Chính

| Hạng mục | Giá trị |
|---|---:|
| Số trạm | 5 |
| Giai đoạn dữ liệu | 2015-01-01 đến 2025-12-31 |
| Số bản ghi merged panel | 20,090 |
| Số feature mô hình | 46 |
| Train split | 2015-2022 |
| Future holdout | 2023-2025 |
| XGBoost PR-AUC | 0.974 |
| F2-score | 0.925 |
| Recall | 0.939 |
| Precision | 0.874 |

## Cấu Trúc Repository

```text
.
├── data/                 # Dữ liệu gốc, dữ liệu merge và temporal splits
├── notebooks/            # Notebook EDA, feature engineering và modeling
├── reports/              # Báo cáo EDA/preprocessing public
├── report_figures/       # Hình minh họa dùng trong báo cáo
├── src/                  # Pipeline thu thập, merge, preprocessing
├── tests/                # Contract tests cho backend/frontend demo
├── saltyseq-demo/        # Ứng dụng demo local phục vụ trình bày
│   ├── backend/          # FastAPI, inference, SQLite, scheduler, SPM explainer
│   └── frontend/         # React 18 CDN, CSS, assets, UI pages
├── requirements.txt      # Dependency cho pipeline nghiên cứu
└── run_pipeline.py       # Entry point chạy pipeline dữ liệu
```

Các file ngữ cảnh agent (`AGENTS.md`, `CLAUDE.md`, `.claude/`, `.agents/`) và báo cáo LaTeX nội bộ (`report_cs313.tex`) được ignore để repository public gọn hơn.

## Chạy Pipeline Dữ Liệu

Cài dependency:

```bash
pip install -r requirements.txt
```

Chạy pipeline:

```bash
python run_pipeline.py
```

Pipeline thực hiện:

1. Thu thập NDVI/LST từ Google Earth Engine.
2. Thu thập thời tiết và đất từ Open-Meteo ERA5-Land.
3. Tạo hoặc nạp tín hiệu salinity theo trạm.
4. Merge dữ liệu theo khóa `(location_id, date)`.
5. Tạo feature rolling, lag, tendency và temporal splits.

Nếu chạy Google Earth Engine lần đầu:

```bash
python -c "import ee; ee.Authenticate()"
```

## Chạy Demo Web

Demo nằm trong thư mục `saltyseq-demo/` và được serve trực tiếp bởi FastAPI.

```bash
cd saltyseq-demo
pip install -r requirements.txt
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Mở trình duyệt tại:

```text
http://127.0.0.1:8000
```

Các trang chính:

- **Dự báo**: chọn trạm/ngày, tải 46 feature, chạy inference XGBoost và xem SPM patterns.
- **Khuyến nghị**: đồng bộ kết quả dự báo theo trạm và sinh hành động gợi ý.
- **Đặc trưng**: giải thích ý nghĩa toàn bộ feature book.
- **Bản đồ**: hiển thị 5 trạm quan trắc tại Bến Tre.
- **Về dự án**: mô tả pipeline, mô hình, metric và kiến trúc hệ thống.

## API Chính Của Demo

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | `/api/stations` | Danh sách trạm và thống kê stress |
| GET | `/api/data/{station_id}/{date}` | Prefill 46 feature từ `merged_final.csv` |
| POST | `/api/predict` | XGBoost inference + PrefixSpan explanation |
| GET | `/api/trends` | Chuỗi xu hướng 7/30/90 ngày |
| GET | `/api/history` | Lịch sử dự báo SQLite |
| DELETE | `/api/history/{id}` | Xóa một record lịch sử |
| DELETE | `/api/history/all` | Xóa toàn bộ lịch sử |
| GET | `/api/pipeline/status` | Trạng thái scheduler |
| POST | `/api/pipeline/run` | Trigger pipeline placeholder |

## Chính Sách Đánh Giá

- Không dùng random split cho time-series.
- Train/validation nằm trong giai đoạn 2015-2022.
- Future holdout 2023-2025 chỉ dùng để đánh giá cuối.
- Không dùng SMOTE/ADASYN trên chuỗi thời gian để tránh leakage.
- Mục tiêu dự báo là crop stress response, không phải ngưỡng salinity đơn biến.

## Ghi Chú Repository

- Demo là local-only, không yêu cầu deploy cloud.
- SQLite history, pipeline status và log là runtime state, không commit.
- Model/data artifact lớn được ignore để tránh churn khi export lại; chỉ commit có chủ đích khi cần tái tạo demo.

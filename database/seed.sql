INSERT INTO receipt_format
(format_display_name, format_internal_name, receipt_title, legal_reference_first, legal_reference_second)
VALUES 
('Mẫu số 01 - VT', 'Mẫu nhập kho tiêu chuẩn 21092002', 'PHIẾU NHẬP KHO', 'Ban hành theo Thông tư số 200/2014/TT-BTC', 'Ngày 22/11/2014 của Bộ Tài chính');

INSERT INTO receipt
(receipt_format_id, receipt_code, receipt_date, unit, department, debit_account, credit_account, deliverer_name, reference_type, reference_code, reference_date, reference_issuer, warehouse_name, warehouse_location, total_monetary_value, attached_document_amount)
VALUES
(1, 'NK-2026-000818', '2026-08-18', 'Công ty TNHH ABC', 'Kho hàng tiêu thụ', '156', '331', 'Nguyễn Văn A', 'Quyết định quản lý hàng tiêu thụ', 'QĐ-2026-145', '2012-05-13', 'Công ty TNHH ABC', 'Kho hàng số 01', 'Hà Nội', 'Mười lăm triệu không trăm bốn mươi nghìn đồng', 3);

INSERT INTO items
(receipt_id, item_name, item_code, unit_of_mesurement, documented_quantity, received_quantity, unit_price, total_price)
VALUES
(1, 'Giấy A4 Double A', 'GA4-001', 'Ram', 100, 100, 85000, 8500000),
(1, 'Bút bi Thiên Long', 'BT-002', 'Hộp', 50, 48, 45000, 2160000),
(1, 'Sổ tay A5', 'ST-003', 'Quyển', 80, 80, 32000, 2560000),
(1, 'Kẹp tài liệu', 'KT-004', 'Hộp', 30, 28, 65000, 1820000);

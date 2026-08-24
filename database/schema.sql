-- create database test_warehouse;

--mẫu đơn
create table receipt_format (
	id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	format_display_name VARCHAR(100) NOT NULL,
	format_internal_name VARCHAR(150) NOT NULL,
	receipt_title VARCHAR(100) NOT NULL,
	legal_reference_first TEXT NOT NULL,
	legal_reference_second TEXT NULL,
	last_modified TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	deleted BOOLEAN NOT NULL DEFAULT false
);

--đơn
create table receipt (
	id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	receipt_format_id INT NOT NULL,
	receipt_code VARCHAR(255) NOT NULL,
	receipt_date DATE NOT NULL,
	unit VARCHAR(100) NOT NULL,
	department VARCHAR(100) NOT NULL,
	debit_account VARCHAR(100) NULL,		--nợ
	credit_account VARCHAR(100) NULL,		--có
	deliverer_name VARCHAR(255) NULL,
	reference_type VARCHAR(255) NULL,
	reference_code VARCHAR(255) NULL,
	reference_date DATE NULL,
	reference_issuer VARCHAR(255) NULL,
	warehouse_name VARCHAR(255) NOT NULL,
	warehouse_location VARCHAR(255) NOT NULL,
	total_items_price NUMERIC(18, 2) NULL DEFAULT 0,
 	total_monetary_value VARCHAR(255) NOT NULL,
	attached_document_amount INT NOT NULL DEFAULT 0,
	last_modified TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	deleted BOOLEAN NOT NULL DEFAULT false
); 

--mặt hàng
create table items (
	id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	receipt_id BIGINT NOT NULL,
	item_name VARCHAR(255) NOT NULL,
	item_code VARCHAR(255) NOT NULL,
	unit_of_mesurement VARCHAR(100) NOT NULL,
	documented_quantity INT NOT NULL DEFAULT 0,
	received_quantity INT NOT NULL DEFAULT 0,
	unit_price NUMERIC(18, 2),			--đơn giá
	total_price NUMERIC(18, 2), 		--thành tiền
	last_modified TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	deleted BOOLEAN NOT NULL DEFAULT false
);

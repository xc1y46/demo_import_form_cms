//Do lỗi zod.parse() trả lại và tên bảng trong prisma viết hoa khác nhau nên để các
//trường lowercase và hạ case khi dùng string tham chiếu vào 2 enum dưới
export enum ErrorField {
    pageindex = "Trang hiện tại",
    pagesize = "Số trang",
    receiptcode = "Mã phiếu",
    itemcode = "Mã mặt hàng cùng đơn"
}

export enum TableModel {
    receipt = "Phiếu",
    receipt_format = "Mẫu phiếu",
    items = "Mặt hàng",
}

export enum ErrorType {
    //Ghép đằng sau
    Exist = "đã tồn tại",
    NotExist = "không tồn tại",
    NotExistOrDeleted = "không tồn tại hoặc đã bị xóa",
    WrongDataType = "sai kiểu dữ liệu",
    InvalidData = "không hợp lệ",
    WrongFormat = "sai định dạng",
    TooShort = "quá ngắn",
    TooLong = "quá dài",
    NumTooBig = "quá lớn",
    NumTooSmall = "quá nhỏ",
    //Ghép đằng trước
    Required = "Phải nhập dữ liệu",
    InvalidField = "Trường dữ liệu",
}

export enum SuccessAction {
    //Trước
    delete = "Xoá",
    create = "Tạo mới",
    update = "Cập nhật",
}
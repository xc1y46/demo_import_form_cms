//Do lỗi zod.parse() trả lại và tên bảng trong prisma viết hoa khác nhau nên để các
//trường lowercase và hạ case khi dùng string tham chiếu vào 2 enum dưới
export enum ErrorField {
    pageindex = "Trang hiện tại",
    pagesize = "Số trang",
    receiptcode = "Mã phiếu",
    itemcode = "Mã mặt hàng cùng đơn",
    receiptformatid = "Id mẫu phiếu",
    formatinternalname = "Tên hệ thống của mẫu phiếu",
    receipttitle = "Tên phiếu",
    receiptdatestart = "Ngày nhập",
    receiptdateend = "Ngày nhập",
}

export enum TableModel {
    receipt = "Đơn phiếu",
    receipt_format = "Mẫu đơn",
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
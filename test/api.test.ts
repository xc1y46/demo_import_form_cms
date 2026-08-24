import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app";
import * as tu from "./testUtil";

describe("API đơn phiếu", () => {
    it("GET /api/receipt sẽ return tất cả các đơn phiếu", async () => {
        const response = await request(app).get("/api/receipt");
            
        expect(response.status).toBe(200);
        expect(response.body).toEqual(expect.arrayContaining([
            expect.objectContaining({
                "id": expect.any(Number),
                "receiptTitle": expect.any(String),
                "receiptCode": expect.any(String),
                "receiptDate": expect.any(String),
                "unit": expect.any(String),
                "department": expect.any(String),
                "warehouseName": expect.any(String),
                "lastModified": expect.any(String)
            })
        ]));
    });
    it("GET /api/receipt?id= sẽ return chi tiết một đơn phiếu", async () => {
        const response = await request(app)
            .get("/api/receipt")
            .query({id: 2});
            
        expect(response.status).toBe(200);
        expect(response.body).toMatchObject({
            "id": expect.any(Number),
            "formatDisplayName": expect.any(String),
            "legalReferenceFirst": expect.any(String),
            "legalReferenceSecond": tu.nullableField("string"),
            "receiptTitle": expect.any(String),
            "receiptCode": expect.any(String),
            "receiptDate": expect.any(String),
            "unit": expect.any(String),
            "department": expect.any(String),
            "debitAccount": tu.nullableField("string"),
            "creditAccount": tu.nullableField("string"),
            "delivererName": tu.nullableField("string"),
            "referenceType": tu.nullableField("string"),
            "referenceCode": tu.nullableField("string"),
            "referenceDate": tu.nullableField("string"),
            "referenceIssuer": tu.nullableField("string"),
            "warehouseName": expect.any(String),
            "warehouseLocation": expect.any(String),
            "totalItemsPrice": expect.any(Number),
            "totalMonetaryValue": expect.any(String),
            "attachedDocumentAmount": expect.any(Number),
            "lastModified": expect.any(String),
            "items": tu.nullableField("array", expect.arrayContaining([
                expect.objectContaining({
                    "id": expect.any(Number),
                    "itemName": expect.any(String),
                    "itemCode": expect.any(String),
                    "unitOfMesurement": expect.any(String),
                    "documentedQuantity": expect.any(Number),
                    "receivedQuantity": expect.any(Number),
                    "unitPrice": expect.any(Number),
                    "totalPrice": expect.any(Number)
                })
            ]))
        });
    });
    it("DELETE /api/receipt?id= sẽ xoá mềm một đơn phiếu và return message", async () => {
        const response = await request(app)
            .delete("/api/receipt")
            .query({id: 2});
            
        expect(response.status).toBe(200);
        expect(response.body).toMatchObject({
            "message": expect.any(String),
        });
    });
});
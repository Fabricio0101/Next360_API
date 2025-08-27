"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteSale = exports.updateSale = exports.getSaleById = exports.getUserSales = exports.getAllSales = exports.createSale = void 0;
const sales_service_1 = require("../services/sales.service");
const errorHandler_1 = require("../utils/errorHandler");
const createSale = async (req, res) => {
    try {
        const systemId = req.systemContext.systemId;
        const userId = req.user.id;
        const saleData = {
            ...req.body,
            userId, // Usar o ID do usuário autenticado
        };
        const sale = await sales_service_1.SalesService.createSale(systemId, saleData);
        res.status(201).json(sale);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.createSale = createSale;
const getAllSales = async (req, res) => {
    try {
        const systemId = req.systemContext.systemId;
        const sales = await sales_service_1.SalesService.getSystemSales(systemId);
        res.status(200).json(sales);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.getAllSales = getAllSales;
const getUserSales = async (req, res) => {
    try {
        const systemId = req.systemContext.systemId;
        const userId = req.user.id;
        const sales = await sales_service_1.SalesService.getUserSales(systemId, userId);
        res.status(200).json(sales);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.getUserSales = getUserSales;
const getSaleById = async (req, res) => {
    try {
        const systemId = req.systemContext.systemId;
        const saleId = Number(req.params.id);
        const sale = await sales_service_1.SalesService.getSaleById(systemId, saleId);
        res.status(200).json(sale);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.getSaleById = getSaleById;
const updateSale = async (req, res) => {
    try {
        const systemId = req.systemContext.systemId;
        const saleId = Number(req.params.id);
        const userId = req.user.id;
        const updateData = req.body;
        const sale = await sales_service_1.SalesService.updateSale(systemId, saleId, userId, updateData);
        res.status(200).json(sale);
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.updateSale = updateSale;
const deleteSale = async (req, res) => {
    try {
        const systemId = req.systemContext.systemId;
        const saleId = Number(req.params.id);
        const userId = req.user.id;
        await sales_service_1.SalesService.deleteSale(systemId, saleId, userId);
        res.status(200).json({ message: "Venda deletada com sucesso" });
    }
    catch (error) {
        (0, errorHandler_1.handleError)(error, res);
    }
};
exports.deleteSale = deleteSale;

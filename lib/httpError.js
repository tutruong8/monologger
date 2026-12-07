function createHttpError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

function errorHandler(err) {
    const requestedStatus = Number(err.statusCode || err.status);
    console.error(err);
    const statusCode = Number.isInteger(requestedStatus) && requestedStatus >= 400 && requestedStatus < 600 ? requestedStatus : 500;
    return new Response(JSON.stringify({ error: (statusCode === 500 ? 'Something went wrong' : err.message) || 'Internal Server Error' }), {
        status: statusCode,
        headers: { 'Content-Type': 'application/json' },
    });
}

export { createHttpError, errorHandler };
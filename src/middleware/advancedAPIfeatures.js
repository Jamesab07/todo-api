const advancedAPIfeatures = (model, populate) => async (req, res, next) => {
  let query;
  //Build the query/filtering
  const queryObj = { ...req.query };
  const excludedFields = ['sort', 'page', 'limit', 'fields'];
  excludedFields.forEach((el) => {
    delete queryObj[el];
  });

  //advanced filtering

  let queryString = JSON.stringify(queryObj);
  queryString = queryString.replace(
    /\b(gte|gt|lt|lte)\b/g,
    (match) => `$${match}`,
  );

  query = model.find(JSON.parse(queryString));

  //Sorting
  if (req.query.sort) {
    const sortBy = req.query.sort.split(',').join(' ');
    query = query.sort(sortBy);
  } else {
    query = query.sort('-createdAt');
  }

  //field Limiting
  if (req.query.fields) {
    const fields = req.query.fields.split(',').join(' ');
    query = query.select(fields);
  } else {
    query = query.select('-__v');
  }

  //pagination
  const page = req.query.page * 1 || 1;
  const limit = (req.query.limit * 1) | 10;
  const skip = (page - 1) * limit;
  const totalDocs = await model.countDocuments();

  query = query.skip(skip).limit(limit);

  if (req.query.page) {
    if (skip >= totalDocs) throw new Error('This page is not found');
  }

  // Executes if a condition or option is passed into the populate method
  if (populate) {
    query = query.populate(populate);
  }

  const results = await query;
  //console.log(query);
  res.advancedAPIfeatures = {
    status: 'success',
    results: results.length,
    data: results,
  };

  next();
};

module.exports = advancedAPIfeatures;

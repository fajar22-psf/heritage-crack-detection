const handlePredict = async () => {
  const formData = new FormData();
  formData.append('image', selectedImage); // this should be your uploaded file

  try {
    const response = await axios.post('http://localhost:5000/predict', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    console.log('Prediction result:', response.data);
    alert('Prediction: ' + response.data.result);
  } catch (error) {
    console.error('Prediction error:', error.response?.data || error.message);
    alert('Prediction failed.');
  }
};


export const analyzeRepo = async (url: string) => {
    console.log('Analyzing repo:', url);
    const token = localStorage.getItem('token');
    try {
        const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` })
            },
            body: JSON.stringify({ url }),
        });

        const contentType = response.headers.get('content-type');
        if (!response.ok) {
            let errorMessage = 'Analysis failed';
            if (contentType && contentType.includes('application/json')) {
                const errorData = await response.json();
                errorMessage = errorData.error || errorMessage;
            } else {
                const textError = await response.text();
                errorMessage = textError || `Server Error: ${response.status}`;
            }
            console.error('API Error:', errorMessage);
            throw new Error(errorMessage);
        }

        return response.json();
    } catch (err: any) {
        console.error('Fetch error:', err);
        throw err;
    }
};

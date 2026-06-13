import React, { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { aiService } from '../../services/aiService';

interface ChatMessage {
  role: 'customer' | 'ai';
  content: string;
}

export const ChatbotPage: React.FC = () => {
  const [customerType, setCustomerType] = useState('parent');
  const [message, setMessage] = useState('Tôi muốn tìm gia sư Toán lớp 9 khu vực Hà Đông tối 2,4,6');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [extractedData, setExtractedData] = useState<Record<string, unknown>>({});
  const [intent, setIntent] = useState<string>('');
  const [isSending, setIsSending] = useState(false);

  const handleSend = async () => {
    if (!message.trim()) return;
    const customerMessage = message.trim();
    setMessages((prev) => [...prev, { role: 'customer', content: customerMessage }]);
    setMessage('');
    setIsSending(true);
    try {
      const result = await aiService.sendChatbotMessage(customerMessage, customerType);
      setMessages((prev) => [...prev, { role: 'ai', content: result.reply }]);
      setExtractedData(result.extractedData || {});
      setIntent(result.intent);
    } catch (error) {
      setMessages((prev) => [...prev, { role: 'ai', content: 'Xin lỗi, hiện chatbot chưa xử lý được tin nhắn này. Vui lòng kiểm tra backend.' }]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Chatbot & Inbox" description="Kiểm thử chatbot tư vấn và trích xuất lead từ phụ huynh/gia sư" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold">Hội thoại thử nghiệm</h3>
            </CardHeader>
            <CardBody className="space-y-4">
              <div className="h-96 overflow-y-auto rounded-lg border border-gray-200 bg-gray-50 p-4 space-y-3">
                {messages.length === 0 && (
                  <p className="text-sm text-gray-500">Nhập tin nhắn bên dưới để kiểm thử chatbot AI.</p>
                )}
                {messages.map((item, idx) => (
                  <div key={idx} className={`flex ${item.role === 'ai' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xl rounded-lg px-4 py-2 text-sm ${item.role === 'ai' ? 'bg-indigo-100 text-indigo-900' : 'bg-white text-gray-800 border border-gray-200'}`}>
                      {item.content}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <Select
                  className="md:col-span-1"
                  value={customerType}
                  onChange={(event) => setCustomerType(event.target.value)}
                  options={[
                    { value: 'parent', label: 'Phụ huynh' },
                    { value: 'tutor', label: 'Gia sư' },
                  ]}
                />
                <Input className="md:col-span-2" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Nhập tin nhắn khách hàng..." />
                <Button onClick={handleSend} isLoading={isSending}>Gửi AI</Button>
              </div>
            </CardBody>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <h4 className="text-sm font-semibold">Intent AI nhận diện</h4>
            </CardHeader>
            <CardBody>
              <p className="text-sm font-medium text-indigo-700">{intent || 'Chưa có dữ liệu'}</p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h4 className="text-sm font-semibold">Thông tin AI trích xuất</h4>
            </CardHeader>
            <CardBody>
              {Object.keys(extractedData).length === 0 ? (
                <p className="text-sm text-gray-600">Chưa có dữ liệu lead.</p>
              ) : (
                <pre className="overflow-x-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
                  {JSON.stringify(extractedData, null, 2)}
                </pre>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};
